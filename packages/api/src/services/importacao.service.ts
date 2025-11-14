import type {
  BankStatementImportSchema,
  BoletoImportSchema,
  CreditCardImportSchema,
} from '@my-billings/shared';
import type { ClientSession } from 'mongoose';
import { startSession } from 'mongoose';
import { BoletoModel } from '../models/boleto.model';
import { CartaoModel } from '../models/cartao.model';
import { CategoriaUsuarioModel } from '../models/categoria-usuario.model';
import { ContaModel } from '../models/conta.model';
import type { IImportacaoDocument } from '../models/importacao.model';
import { ImportacaoModel } from '../models/importacao.model';
import { ParcelaModel } from '../models/parcela.model';
import { TransacaoModel } from '../models/transacao.model';
import type {
  BoletoId,
  CartaoId,
  CategoriaId,
  ContaId,
  ImportacaoId,
  TransacaoId,
  UsuarioId,
} from '../models/types/branded-ids';
import {
  ensureUserHasCategories,
  getCategoriasMapByUsuario,
  getNaoCategorizado,
} from './categoria-helper.service';
import { inferCategory } from './categorization.service';
import { calculateTransactionHash, detectDuplicateTransactions } from './import.validation';

export type ProcessingResult = {
  success: boolean;
  importacaoId: ImportacaoId;
  message: string;
};

type TransactionToImport = {
  data: Date;
  descricao: string;
  valor: number;
  categoriaId: CategoriaId;
  fonte: 'manual' | 'custom' | 'default' | 'nenhuma';
  regraCategorizacaoId?: string;
  parcelada?: boolean;
  numeroParcelas?: number;
};

type CategorizationStats = {
  categorizacaoCustom: number;
  categorizacaoDefault: number;
  categorizacaoManual: number;
  categorizacaoNenhuma: number;
};

const createCategoriasMap = async (
  usuarioId: UsuarioId,
  session: ClientSession
): Promise<Map<string, CategoriaId>> => {
  return getCategoriasMapByUsuario(usuarioId, session);
};

const getOutrosCategoriaId = async (
  usuarioId: UsuarioId,
  session: ClientSession
): Promise<CategoriaId | undefined> => {
  const categoriaId = await getNaoCategorizado(usuarioId, session);
  return categoriaId || undefined;
};

type CategorizeTransactionInput = {
  descricao: string;
  categoria?: string;
  usuarioId: UsuarioId;
  categoriasMap: Map<string, CategoriaId>;
  outrosId: CategoriaId | undefined;
  session: ClientSession;
};

const categorizeTransaction = async (
  input: CategorizeTransactionInput
): Promise<{
  categoriaId: CategoriaId;
  fonte: 'manual' | 'custom' | 'default' | 'nenhuma';
  regraCategorizacaoId?: string;
}> => {
  if (input.categoria) {
    let manualCatId = input.categoriasMap.get(input.categoria.toLowerCase());

    // If category doesn't exist, create it within the transaction
    if (!manualCatId) {
      const [newCategoria] = await CategoriaUsuarioModel.create(
        [
          {
            usuarioId: input.usuarioId,
            nomeOverride: input.categoria,
            descricaoOverride: `Categoria importada automaticamente: ${input.categoria}`,
            isDefault: false,
            ativo: true,
          },
        ],
        { session: input.session }
      );

      manualCatId = newCategoria._id as CategoriaId;
      // Update the map for subsequent transactions
      input.categoriasMap.set(input.categoria.toLowerCase(), manualCatId);
    }

    return { categoriaId: manualCatId, fonte: 'manual' };
  }

  const categorizationResult = await inferCategory(input.descricao, input.usuarioId, input.session);

  if (categorizationResult.categoriaId) {
    return {
      categoriaId: categorizationResult.categoriaId,
      fonte: categorizationResult.fonte,
      regraCategorizacaoId: categorizationResult.regraCategorizacaoId?.toString(),
    };
  }

  if (!input.outrosId) {
    throw new Error(
      'Categoria padrão "Não Categorizado" não encontrada. Execute o seed do banco de dados.'
    );
  }

  return { categoriaId: input.outrosId, fonte: 'nenhuma' };
};

const createInstallments = async (
  transacaoId: TransacaoId,
  valor: number,
  numeroParcelas: number,
  dataInicial: Date,
  importacaoId: ImportacaoId,
  session: ClientSession
): Promise<number> => {
  if (numeroParcelas <= 1) {
    return 0;
  }

  const valorParcela = Math.round((valor / numeroParcelas) * 100) / 100;
  const resto = Math.round((valor - valorParcela * numeroParcelas) * 100) / 100;

  let parcelasCreated = 0;

  for (let parcela = 2; parcela <= numeroParcelas; parcela++) {
    const dataVencimento = new Date(dataInicial);
    dataVencimento.setMonth(dataVencimento.getMonth() + parcela - 1);

    await ParcelaModel.create(
      [
        {
          transacaoId,
          numero: parcela,
          valor: parcela === 2 ? valorParcela + resto : valorParcela,
          dataVencimento,
          status: 'pendente',
          importacaoId,
        },
      ],
      { session }
    );
    parcelasCreated++;
  }

  return parcelasCreated;
};

const getExistingTransactionHashes = async (
  usuarioId: UsuarioId,
  cartaoId: CartaoId | undefined,
  contaId: ContaId | undefined,
  session: ClientSession
): Promise<Set<string>> => {
  const filter: Record<string, unknown> = { usuarioId };
  if (cartaoId) {
    filter.cartaoId = cartaoId;
  }
  if (contaId) {
    filter.contaId = contaId;
  }

  const existingTransactions = await TransacaoModel.find(filter).session(session);

  const existingHashes = new Set<string>();
  for (const t of existingTransactions) {
    const hash = calculateTransactionHash(t.data.toISOString().split('T')[0], t.descricao, t.valor);
    existingHashes.add(hash);
  }

  return existingHashes;
};

export const processCreditCardImport = async (
  data: CreditCardImportSchema,
  arquivoNome: string,
  arquivoHash: string,
  usuarioId: UsuarioId,
  providedCardId?: string
): Promise<ProcessingResult> => {
  // Garante que o usuário tenha categorias associadas
  await ensureUserHasCategories(usuarioId);

  const session = await startSession();
  session.startTransaction();

  try {
    const importRecord = await ImportacaoModel.create(
      [
        {
          usuarioId,
          tipo: 'cartao',
          status: 'processando',
          arquivoNome,
          arquivoHash,
          totalRegistros: data.transacoes.length,
          resumo: { transacoesCreated: 0 },
        },
      ],
      { session }
    );

    const importacaoId = importRecord[0]._id as ImportacaoId;

    let cartaoId: CartaoId;
    let cartoesCreated = 0;

    // If cardId is provided, use it directly
    if (providedCardId) {
      const providedCard = await CartaoModel.findOne({
        _id: providedCardId,
        usuarioId,
      }).session(session);

      if (!providedCard) {
        throw new Error('Cartão especificado não encontrado ou não pertence ao usuário');
      }

      cartaoId = providedCard._id as CartaoId;
    } else {
      // Original logic: find or create based on card number and brand
      const existingCard = await CartaoModel.findOne({
        usuarioId,
        ultimosDigitos: data.cartao.ultimosDigitos,
        bandeira: data.cartao.bandeira,
      }).session(session);

      if (existingCard) {
        cartaoId = existingCard._id as CartaoId;
      } else {
        const newCard = await CartaoModel.create(
          [
            {
              nome:
                data.cartao.nome || `Cartão ${data.cartao.bandeira} ${data.cartao.ultimosDigitos}`,
              tipo: 'credito',
              bandeira: data.cartao.bandeira,
              ultimosDigitos: data.cartao.ultimosDigitos,
              diaVencimento: data.cartao.diaVencimento,
              diaFechamento: data.cartao.diaFechamento,
              limite: data.cartao.limite,
              usuarioId,
              criadoAutomaticamente: true,
              importacaoId,
            },
          ],
          { session }
        );
        cartaoId = newCard[0]._id as CartaoId;
        cartoesCreated = 1;
      }
    }

    const categoriasMap = await createCategoriasMap(usuarioId, session);
    const outrosId = await getOutrosCategoriaId(usuarioId, session);

    const transactionsToImport: TransactionToImport[] = [];
    const stats: CategorizationStats = {
      categorizacaoCustom: 0,
      categorizacaoDefault: 0,
      categorizacaoManual: 0,
      categorizacaoNenhuma: 0,
    };

    for (const t of data.transacoes) {
      const result = await categorizeTransaction({
        descricao: t.descricao,
        categoria: t.categoria,
        usuarioId,
        categoriasMap,
        outrosId,
        session,
      });

      if (result.fonte === 'manual') {
        stats.categorizacaoManual++;
      } else if (result.fonte === 'custom') {
        stats.categorizacaoCustom++;
      } else if (result.fonte === 'default') {
        stats.categorizacaoDefault++;
      } else {
        stats.categorizacaoNenhuma++;
      }

      transactionsToImport.push({
        data: new Date(t.data),
        descricao: t.descricao,
        valor: t.valor,
        categoriaId: result.categoriaId,
        fonte: result.fonte,
        regraCategorizacaoId: result.regraCategorizacaoId,
        parcelada: t.parcelada,
        numeroParcelas: t.numeroParcelas,
      });
    }

    const existingHashes = await getExistingTransactionHashes(
      usuarioId,
      cartaoId,
      undefined,
      session
    );

    const duplicates = detectDuplicateTransactions(
      data.transacoes.map((t) => ({
        data: t.data,
        descricao: t.descricao,
        valor: t.valor,
      })),
      existingHashes
    );

    let parcelasCreated = 0;
    const registrosDuplicados = duplicates.size;

    // Prepare non-duplicate transactions for bulk insert
    const transactionsToCreate = transactionsToImport
      .filter((_, index) => !duplicates.has(index))
      .map((t) => ({
        descricao: t.descricao,
        valor: t.valor,
        data: t.data,
        tipo: 'despesa' as const,
        meioPagamento: 'cartao' as const,
        status: 'efetivada' as const,
        cartaoId,
        categoriaId: t.categoriaId,
        fonteCategorizacao: t.fonte,
        regraCategorizacaoId: t.regraCategorizacaoId,
        usuarioId,
        recorrente: false,
        parcelada: t.parcelada || false,
        numeroParcelas: t.numeroParcelas,
        importacaoId,
      }));

    // Bulk insert all transactions
    const insertedTransactions =
      transactionsToCreate.length > 0
        ? await TransacaoModel.insertMany(transactionsToCreate, { session })
        : [];

    const transacoesCreated = insertedTransactions.length;

    // Handle installments for parceladas (requires sequential processing)
    const transactionsWithIndexes = transactionsToImport
      .map((t, index) => ({ transaction: t, originalIndex: index }))
      .filter(({ originalIndex }) => !duplicates.has(originalIndex));

    for (let i = 0; i < insertedTransactions.length; i++) {
      const t = transactionsWithIndexes[i].transaction;

      if (t.parcelada && t.numeroParcelas) {
        const transacaoId = insertedTransactions[i]._id as TransacaoId;
        const installmentsCreated = await createInstallments(
          transacaoId,
          t.valor,
          t.numeroParcelas,
          t.data,
          importacaoId,
          session
        );
        parcelasCreated += installmentsCreated;
      }
    }

    await ImportacaoModel.findByIdAndUpdate(
      importacaoId,
      {
        status: transacoesCreated > 0 ? 'concluido' : 'erro',
        registrosImportados: transacoesCreated,
        registrosDuplicados,
        registrosErro: 0,
        resumo: {
          cartoesCreated,
          transacoesCreated,
          parcelasCreated,
          ...stats,
        },
      },
      { session }
    );

    await session.commitTransaction();

    return {
      success: true,
      importacaoId,
      message: `Importação concluída: ${transacoesCreated} transações, ${parcelasCreated} parcelas, ${registrosDuplicados} duplicadas`,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

export const processBankStatementImport = async (
  data: BankStatementImportSchema,
  arquivoNome: string,
  arquivoHash: string,
  usuarioId: UsuarioId
): Promise<ProcessingResult> => {
  // Garante que o usuário tenha categorias associadas
  await ensureUserHasCategories(usuarioId);

  const session = await startSession();
  session.startTransaction();

  try {
    const importRecord = await ImportacaoModel.create(
      [
        {
          usuarioId,
          tipo: 'extrato',
          status: 'processando',
          arquivoNome,
          arquivoHash,
          totalRegistros: data.transacoes.length,
          resumo: { transacoesCreated: 0 },
        },
      ],
      { session }
    );

    const importacaoId = importRecord[0]._id as ImportacaoId;

    let contaId: ContaId;
    let contasCreated = 0;

    const existingAccount = await ContaModel.findOne({
      usuarioId,
      banco: data.conta.banco,
      numeroConta: data.conta.numeroConta,
    }).session(session);

    if (existingAccount) {
      contaId = existingAccount._id as ContaId;
    } else {
      const newAccount = await ContaModel.create(
        [
          {
            nome: data.conta.nome || `${data.conta.banco} - ${data.conta.numeroConta}`,
            banco: data.conta.banco,
            numeroConta: data.conta.numeroConta,
            agencia: data.conta.agencia,
            tipo: data.conta.tipo,
            saldoAtual: data.extrato.saldoFinal,
            usuarioId,
            criadoAutomaticamente: true,
            importacaoId,
          },
        ],
        { session }
      );
      contaId = newAccount[0]._id as ContaId;
      contasCreated = 1;
    }

    const categoriasMap = await createCategoriasMap(usuarioId, session);
    const outrosId = await getOutrosCategoriaId(usuarioId, session);

    const stats: CategorizationStats = {
      categorizacaoCustom: 0,
      categorizacaoDefault: 0,
      categorizacaoManual: 0,
      categorizacaoNenhuma: 0,
    };

    const existingHashes = await getExistingTransactionHashes(
      usuarioId,
      undefined,
      contaId,
      session
    );

    const duplicates = detectDuplicateTransactions(
      data.transacoes.map((t) => ({
        data: t.data,
        descricao: t.descricao,
        valor: Math.abs(t.valor),
      })),
      existingHashes
    );

    const registrosDuplicados = duplicates.size;
    let saldoCalculado = data.extrato.saldoInicial;

    // Prepare categorization results and transactions for bulk insert
    const transactionsToPrepare = data.transacoes
      .map((t, index) => ({ transaction: t, originalIndex: index }))
      .filter(({ originalIndex }) => !duplicates.has(originalIndex));

    const preparedTransactions = [];

    for (const { transaction: t } of transactionsToPrepare) {
      const result = await categorizeTransaction({
        descricao: t.descricao,
        categoria: t.categoria,
        usuarioId,
        categoriasMap,
        outrosId,
        session,
      });

      if (result.fonte === 'manual') {
        stats.categorizacaoManual++;
      } else if (result.fonte === 'custom') {
        stats.categorizacaoCustom++;
      } else if (result.fonte === 'default') {
        stats.categorizacaoDefault++;
      } else {
        stats.categorizacaoNenhuma++;
      }

      const meioPagamento = t.tipo === 'transferencia' ? 'ted_doc' : 'debito_conta';

      preparedTransactions.push({
        descricao: t.descricao,
        valor: Math.abs(t.valor),
        data: new Date(t.data),
        tipo: t.tipo,
        meioPagamento,
        status: 'efetivada' as const,
        contaId,
        categoriaId: result.categoriaId,
        fonteCategorizacao: result.fonte,
        regraCategorizacaoId: result.regraCategorizacaoId,
        usuarioId,
        recorrente: false,
        parcelada: false,
        importacaoId,
      });

      saldoCalculado += t.valor;
    }

    // Bulk insert all transactions
    const insertedTransactions =
      preparedTransactions.length > 0
        ? await TransacaoModel.insertMany(preparedTransactions, { session })
        : [];

    const transacoesCreated = insertedTransactions.length;

    if (existingAccount) {
      await ContaModel.findByIdAndUpdate(
        contaId,
        { saldoAtual: data.extrato.saldoFinal },
        { session }
      );
    }

    const balanceMismatch = Math.abs(saldoCalculado - data.extrato.saldoFinal) > 0.01;

    await ImportacaoModel.findByIdAndUpdate(
      importacaoId,
      {
        status: transacoesCreated > 0 ? 'concluido' : 'erro',
        registrosImportados: transacoesCreated,
        registrosDuplicados,
        registrosErro: 0,
        resumo: {
          contasCreated,
          transacoesCreated,
          balanceMismatch,
          saldoCalculado,
          saldoEsperado: data.extrato.saldoFinal,
          ...stats,
        },
      },
      { session }
    );

    await session.commitTransaction();

    return {
      success: true,
      importacaoId,
      message: `Importação concluída: ${transacoesCreated} transações, ${registrosDuplicados} duplicadas${balanceMismatch ? ' (alerta: divergência de saldo)' : ''}`,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

const processBoletoPaid = async (
  b: BoletoImportSchema['boletos'][number],
  boletoId: BoletoId,
  usuarioId: UsuarioId,
  importacaoId: ImportacaoId,
  session: ClientSession
): Promise<number> => {
  if (!b.dataPagamento) {
    return 0;
  }

  let contaId: ContaId | undefined;

  if (b.contaPagamento) {
    const conta = await ContaModel.findOne({
      usuarioId,
      numeroConta: b.contaPagamento,
    }).session(session);
    contaId = conta?._id as ContaId | undefined;
  }

  const existingTransaction = await TransacaoModel.findOne({
    usuarioId,
    boletoId,
  }).session(session);

  if (existingTransaction) {
    return 0;
  }

  await TransacaoModel.create(
    [
      {
        descricao: `Pagamento: ${b.descricao}`,
        valor: b.valor,
        data: new Date(b.dataPagamento),
        tipo: 'despesa',
        meioPagamento: 'boleto',
        status: 'efetivada',
        contaId,
        boletoId,
        usuarioId,
        recorrente: false,
        parcelada: false,
        importacaoId,
      },
    ],
    { session }
  );

  return 1;
};

export const processBoletoImport = async (
  data: BoletoImportSchema,
  arquivoNome: string,
  arquivoHash: string,
  usuarioId: UsuarioId
): Promise<ProcessingResult> => {
  // Garante que o usuário tenha categorias associadas
  await ensureUserHasCategories(usuarioId);

  const session = await startSession();
  session.startTransaction();

  try {
    const importRecord = await ImportacaoModel.create(
      [
        {
          usuarioId,
          tipo: 'boleto',
          status: 'processando',
          arquivoNome,
          arquivoHash,
          totalRegistros: data.boletos.length,
          resumo: { transacoesCreated: 0 },
        },
      ],
      { session }
    );

    const importacaoId = importRecord[0]._id as ImportacaoId;

    let boletosCreated = 0;
    let boletosUpdated = 0;
    let transacoesCreated = 0;

    for (const b of data.boletos) {
      const existingBoleto = await BoletoModel.findOne({
        usuarioId,
        codigoBarras: b.codigoBarras,
      }).session(session);

      let boletoId: BoletoId;

      if (existingBoleto) {
        const updates: Record<string, unknown> = {};

        if (b.dataPagamento && !existingBoleto.dataPagamento) {
          updates.dataPagamento = new Date(b.dataPagamento);
          updates.status = 'pago';
        }

        if (Object.keys(updates).length > 0) {
          await BoletoModel.findByIdAndUpdate(existingBoleto._id, updates, { session });
          boletosUpdated++;
        }

        boletoId = existingBoleto._id as BoletoId;
      } else {
        const newBoleto = await BoletoModel.create(
          [
            {
              codigoBarras: b.codigoBarras,
              valor: b.valor,
              dataVencimento: new Date(b.dataVencimento),
              descricao: b.descricao,
              tipo: b.tipo || 'outros',
              beneficiario: b.beneficiario,
              dataPagamento: b.dataPagamento ? new Date(b.dataPagamento) : undefined,
              status: b.dataPagamento ? 'pago' : 'pendente',
              usuarioId,
              importacaoId,
            },
          ],
          { session }
        );
        boletoId = newBoleto[0]._id as BoletoId;
        boletosCreated++;
      }

      const transactionCreated = await processBoletoPaid(
        b,
        boletoId,
        usuarioId,
        importacaoId,
        session
      );
      transacoesCreated += transactionCreated;
    }

    await ImportacaoModel.findByIdAndUpdate(
      importacaoId,
      {
        status: 'concluido',
        registrosImportados: boletosCreated + boletosUpdated,
        registrosDuplicados: 0,
        registrosErro: 0,
        resumo: {
          boletosCreated,
          boletosUpdated,
          transacoesCreated,
        },
      },
      { session }
    );

    await session.commitTransaction();

    return {
      success: true,
      importacaoId,
      message: `Importação concluída: ${boletosCreated} boletos criados, ${boletosUpdated} atualizados, ${transacoesCreated} transações`,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

export const getImportById = async (id: ImportacaoId): Promise<IImportacaoDocument | null> => {
  return await ImportacaoModel.findById(id);
};

export const getImportsByUser = async (usuarioId: UsuarioId): Promise<IImportacaoDocument[]> => {
  return await ImportacaoModel.find({ usuarioId }).sort({ createdAt: -1 });
};
