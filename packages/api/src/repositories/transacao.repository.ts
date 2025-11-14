import type { MeioPagamento, StatusTransacao, TipoTransacao } from '@my-billings/shared';
import type { ClientSession } from 'mongoose';
import { CartaoModel } from '../models/cartao.model';
import { ContaModel } from '../models/conta.model';
import { ParcelaModel } from '../models/parcela.model';
import { TransacaoModel } from '../models/transacao.model';
import type {
  CartaoId,
  CategoriaId,
  ContaId,
  ParcelaId,
  TransacaoId,
  UsuarioId,
} from '../models/types/branded-ids';

export type CreateTransacaoData = {
  descricao: string;
  valor: number;
  data: Date;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: CategoriaId;
  contaId?: ContaId;
  cartaoId?: CartaoId;
  contaDestinoId?: ContaId;
  usuarioId: UsuarioId;
  status: StatusTransacao;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  parcelaAtual?: number;
  tags?: string[];
  observacoes?: string;
};

export type CreateParcelaData = {
  numero: number;
  valor: number;
  dataVencimento: Date;
  transacaoId: TransacaoId;
};

export type TransacaoFilters = {
  usuarioId: UsuarioId;
  tipo?: TipoTransacao;
  meioPagamento?: MeioPagamento;
  status?: StatusTransacao;
  categoriaId?: CategoriaId;
  contaId?: ContaId;
  cartaoId?: CartaoId;
  dataInicio?: Date;
  dataFim?: Date;
  page?: number;
  limit?: number;
};

export type PaginatedTransacoesResult = {
  data: Awaited<ReturnType<typeof TransacaoModel.find>>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type UpdateTransacaoData = Partial<CreateTransacaoData>;

export async function createTransacao(data: CreateTransacaoData): Promise<TransacaoId> {
  const session = await TransacaoModel.startSession();
  session.startTransaction();

  try {
    const transacao = await TransacaoModel.create([data], { session });
    const transacaoId = transacao[0]._id;

    if (data.status === 'efetivada') {
      if (data.tipo === 'transferencia') {
        if (!data.contaId || !data.contaDestinoId) {
          throw new Error('Transferência requer conta de origem e destino');
        }
        await processarSaldoTransferencia(data.contaId, data.contaDestinoId, data.valor, session);
      } else if (data.contaId) {
        const valorAjuste = data.tipo === 'despesa' ? -data.valor : data.valor;
        await updateSaldoConta(data.contaId, valorAjuste, session);
      }
    }

    await session.commitTransaction();
    return transacaoId;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function createTransacaoWithParcelas(
  transacaoData: CreateTransacaoData,
  parcelasData: CreateParcelaData[]
): Promise<TransacaoId> {
  const session = await TransacaoModel.startSession();
  session.startTransaction();

  try {
    const transacao = await TransacaoModel.create([transacaoData], { session });
    const transacaoId = transacao[0]._id;

    const parcelasWithId = parcelasData.map((parcela) => ({
      ...parcela,
      transacaoId,
    }));

    await ParcelaModel.create(parcelasWithId, { session });

    if (transacaoData.cartaoId) {
      await updateFaturaCartao(transacaoData.cartaoId, transacaoData.valor, session);
    }

    await session.commitTransaction();
    return transacaoId;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function findTransacaoById(id: TransacaoId) {
  return TransacaoModel.findById(id)
    .populate('categoriaId')
    .populate('contaId')
    .populate('cartaoId')
    .populate('contaDestinoId');
}

export async function listTransacoes(
  filters: TransacaoFilters
): Promise<PaginatedTransacoesResult> {
  const query: Record<string, unknown> = {
    usuarioId: filters.usuarioId,
  };

  if (filters.tipo) {
    query.tipo = filters.tipo;
  }

  if (filters.meioPagamento) {
    query.meioPagamento = filters.meioPagamento;
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.categoriaId) {
    query.categoriaId = filters.categoriaId;
  }

  if (filters.contaId) {
    query.contaId = filters.contaId;
  }

  if (filters.cartaoId) {
    query.cartaoId = filters.cartaoId;
  }

  if (filters.dataInicio || filters.dataFim) {
    const dataFilter: { $gte?: Date; $lte?: Date } = {};
    if (filters.dataInicio) {
      dataFilter.$gte = filters.dataInicio;
    }
    if (filters.dataFim) {
      dataFilter.$lte = filters.dataFim;
    }
    query.data = dataFilter;
  }

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 25;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    TransacaoModel.find(query)
      .sort({ data: -1 })
      .skip(skip)
      .limit(limit)
      .populate('categoriaId')
      .populate('contaId')
      .populate('cartaoId')
      .populate('contaDestinoId'),
    TransacaoModel.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export async function updateTransacao(
  id: TransacaoId,
  updates: UpdateTransacaoData
): Promise<boolean> {
  const result = await TransacaoModel.findByIdAndUpdate(id, updates, { new: true });
  return result !== null;
}

export async function deleteTransacao(id: TransacaoId): Promise<boolean> {
  const transacao = await TransacaoModel.findById(id);

  if (!transacao) {
    return false;
  }

  const session = await TransacaoModel.startSession();
  session.startTransaction();

  try {
    if (transacao.cartaoId) {
      await updateFaturaCartao(transacao.cartaoId, -transacao.valor, session);
    }

    if (transacao.status === 'efetivada') {
      if (transacao.tipo === 'transferencia' && transacao.contaId && transacao.contaDestinoId) {
        await reverterSaldoTransferencia(
          transacao.contaId,
          transacao.contaDestinoId,
          transacao.valor,
          session
        );
      } else if (transacao.contaId) {
        const valorAjuste = transacao.tipo === 'despesa' ? transacao.valor : -transacao.valor;
        await updateSaldoConta(transacao.contaId, valorAjuste, session);
      }
    }

    if (transacao.parcelada) {
      await ParcelaModel.deleteMany({ transacaoId: id }, { session });
    }

    await TransacaoModel.findByIdAndDelete(id, { session });

    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function deleteAllParcelas(transacaoId: TransacaoId): Promise<number> {
  const session = await TransacaoModel.startSession();
  session.startTransaction();

  try {
    const transacoes = await TransacaoModel.find({
      $or: [{ _id: transacaoId }, { parcelaAtual: { $exists: true } }],
    }).session(session);

    for (const transacao of transacoes) {
      if (transacao.cartaoId) {
        await updateFaturaCartao(transacao.cartaoId, -transacao.valor, session);
      }
    }

    const result = await ParcelaModel.deleteMany({ transacaoId }, { session });
    await TransacaoModel.deleteMany(
      {
        $or: [{ _id: transacaoId }, { parcelaAtual: { $exists: true } }],
      },
      { session }
    );

    await session.commitTransaction();
    return result.deletedCount;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function searchTransacoes(usuarioId: UsuarioId, query: string) {
  return TransacaoModel.find({
    usuarioId,
    $or: [
      { descricao: { $regex: query, $options: 'i' } },
      { observacoes: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } },
    ],
  })
    .sort({ data: -1 })
    .populate('categoriaId')
    .populate('contaId')
    .populate('cartaoId')
    .populate('contaDestinoId');
}

export async function updateSaldoConta(
  contaId: ContaId,
  valorAjuste: number,
  session?: ClientSession
): Promise<void> {
  await ContaModel.findByIdAndUpdate(contaId, { $inc: { saldoAtual: valorAjuste } }, { session });
}

async function processarSaldoTransferencia(
  contaOrigemId: ContaId,
  contaDestinoId: ContaId,
  valor: number,
  session: ClientSession
): Promise<void> {
  await updateSaldoConta(contaOrigemId, -valor, session);
  await updateSaldoConta(contaDestinoId, valor, session);
}

async function reverterSaldoTransferencia(
  contaOrigemId: ContaId,
  contaDestinoId: ContaId,
  valor: number,
  session: ClientSession
): Promise<void> {
  await updateSaldoConta(contaOrigemId, valor, session);
  await updateSaldoConta(contaDestinoId, -valor, session);
}

export async function updateFaturaCartao(
  cartaoId: CartaoId,
  valorAjuste: number,
  session?: ClientSession
): Promise<void> {
  await CartaoModel.findByIdAndUpdate(
    cartaoId,
    { $inc: { faturaAtual: valorAjuste } },
    { session }
  );
}

export async function efetivarTransacao(id: TransacaoId): Promise<boolean> {
  const transacao = await TransacaoModel.findById(id);

  if (!transacao) {
    return false;
  }

  if (transacao.status === 'efetivada') {
    return true;
  }

  const session = await TransacaoModel.startSession();
  session.startTransaction();

  try {
    if (transacao.tipo === 'transferencia' && transacao.contaId && transacao.contaDestinoId) {
      await processarSaldoTransferencia(
        transacao.contaId,
        transacao.contaDestinoId,
        transacao.valor,
        session
      );
    } else if (transacao.contaId) {
      const valorAjuste = transacao.tipo === 'despesa' ? -transacao.valor : transacao.valor;
      await updateSaldoConta(transacao.contaId, valorAjuste, session);
    }

    await TransacaoModel.findByIdAndUpdate(
      id,
      {
        status: 'efetivada',
        dataEfetivacao: new Date(),
      },
      { session }
    );

    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function cancelarTransacao(id: TransacaoId): Promise<boolean> {
  const transacao = await TransacaoModel.findById(id);

  if (!transacao) {
    return false;
  }

  if (transacao.status === 'cancelada') {
    return true;
  }

  const session = await TransacaoModel.startSession();
  session.startTransaction();

  try {
    if (transacao.status === 'efetivada') {
      if (transacao.tipo === 'transferencia' && transacao.contaId && transacao.contaDestinoId) {
        await reverterSaldoTransferencia(
          transacao.contaId,
          transacao.contaDestinoId,
          transacao.valor,
          session
        );
      } else if (transacao.contaId) {
        const valorAjuste = transacao.tipo === 'despesa' ? transacao.valor : -transacao.valor;
        await updateSaldoConta(transacao.contaId, valorAjuste, session);
      }
    }

    if (transacao.cartaoId) {
      await updateFaturaCartao(transacao.cartaoId, -transacao.valor, session);
    }

    await TransacaoModel.findByIdAndUpdate(
      id,
      {
        status: 'cancelada',
      },
      { session }
    );

    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function findParcelasByTransacao(transacaoId: TransacaoId) {
  return ParcelaModel.find({ transacaoId }).sort({ numero: 1 });
}

export async function findParcelaById(id: ParcelaId) {
  return ParcelaModel.findById(id);
}

export async function pagarParcela(id: ParcelaId): Promise<boolean> {
  const result = await ParcelaModel.findByIdAndUpdate(
    id,
    {
      status: 'paga',
      dataPagamento: new Date(),
    },
    { new: true }
  );

  return result !== null;
}
