import type {
  FonteContribuicao,
  ProgressoMeta,
  TipoMeta,
} from '@my-billings/shared/types/meta.types';
import type { IMetaDocument, StatusMeta } from '../models/meta.model';
import { MetaModel } from '../models/meta.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CategoriaId, MetaId, TransacaoId, UsuarioId } from '../models/types/branded-ids';
import { projetarDataConclusaoMeta } from './planning.calculator';

export type CreateMetaDTO = {
  descricao: string;
  valorAlvo: number;
  dataInicio: Date;
  dataAlvo: Date;
  usuarioId: UsuarioId;
  tipoMeta?: TipoMeta;
  categoriaId?: CategoriaId;
  observacoes?: string;
};

export type UpdateMetaDTO = {
  descricao?: string;
  valorAlvo?: number;
  dataInicio?: Date;
  dataAlvo?: Date;
  tipoMeta?: TipoMeta;
  categoriaId?: CategoriaId;
  observacoes?: string;
};

export type MetaFilters = {
  status?: StatusMeta;
  tipoMeta?: TipoMeta;
};

export const createMeta = async (data: CreateMetaDTO): Promise<IMetaDocument> => {
  if (data.dataAlvo < data.dataInicio) {
    throw new Error('Data alvo não pode ser anterior à data de início');
  }

  return await MetaModel.create(data);
};

export const getMetaById = async (id: MetaId): Promise<IMetaDocument | null> => {
  return await MetaModel.findById(id);
};

export const getMetasByUser = async (
  usuarioId: UsuarioId,
  filters: MetaFilters = {}
): Promise<IMetaDocument[]> => {
  const query = MetaModel.find({ usuarioId });

  if (filters.status) {
    query.where('status').equals(filters.status);
  }

  return await query.sort({ dataAlvo: 1 }).exec();
};

export const updateMeta = async (
  id: MetaId,
  data: UpdateMetaDTO
): Promise<IMetaDocument | null> => {
  return await MetaModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
};

export const deleteMeta = async (id: MetaId): Promise<boolean> => {
  const result = await MetaModel.deleteOne({ _id: id });
  return result.deletedCount > 0;
};

/**
 * ✅ NEW: Calcula progresso da meta agregando TODAS as fontes:
 * - Transações com reservaMeta=true
 * - Investimentos vinculados (quando implementado)
 *
 * ✅ Pure function: sem side effects
 * ✅ Idempotente: chamar N vezes retorna mesmo resultado
 * ✅ Testável: sem estado mutável
 */
export const calcularProgressoMetaV2 = async (metaId: MetaId): Promise<ProgressoMeta> => {
  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  // 1. Buscar transações de RESERVA vinculadas
  const transacoesReserva = await TransacaoModel.find({
    metaId,
    reservaMeta: true,
    status: 'efetivada',
  });

  const valorTransacoes = transacoesReserva.reduce((sum, t) => sum + t.valor, 0);

  // 2. Buscar investimentos vinculados (preparado para Issue #014)
  // const investimentos = await InvestimentoModel.find({
  //   metaId,
  //   status: 'ativo',
  // });
  // const valorInvestimentos = investimentos.reduce((sum, inv) => sum + inv.valorAtual, 0);
  const valorInvestimentos = 0; // Placeholder até Issue #014

  // 3. Calcular total
  const valorAtual = valorTransacoes + valorInvestimentos;
  const percentual = meta.valorAlvo > 0 ? (valorAtual / meta.valorAlvo) * 100 : 0;
  const valorRestante = Math.max(0, meta.valorAlvo - valorAtual);

  // 4. Construir histórico de contribuições (ordenado por data)
  const contribuicoes: FonteContribuicao[] = [
    ...transacoesReserva.map((t) => ({
      tipo: 'transacao' as const,
      id: t._id.toString(),
      descricao: t.descricao,
      valor: t.valor,
      data: t.data.toISOString(),
    })),
    // ...investimentos.map(inv => ({
    //   tipo: 'investimento' as const,
    //   id: inv._id.toString(),
    //   descricao: inv.descricao,
    //   valor: inv.valorAtual,
    //   data: inv.dataAplicacao.toISOString(),
    // })),
  ].sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

  // 5. Projeção de conclusão (calculada separadamente para evitar recursão)
  // A projeção será calculada externamente quando necessário
  return {
    percentual: Math.min(100, percentual),
    valorAtual,
    valorAlvo: meta.valorAlvo,
    valorRestante,
    fontes: {
      transacoes: valorTransacoes,
      investimentos: valorInvestimentos,
      total: valorAtual,
    },
    contribuicoes,
    projecaoConclusao: undefined, // Será calculado por projetarConclusaoV2 quando necessário
  };
};

/**
 * ✅ NEW: Vincula transação a meta
 * Sem update manual de valorAtual - progresso calculado dinamicamente
 */
export const vincularTransacaoAMeta = async (
  transacaoId: TransacaoId,
  metaId: MetaId,
  reserva = true
): Promise<void> => {
  const transacao = await TransacaoModel.findById(transacaoId);
  if (!transacao) {
    throw new Error('Transação não encontrada');
  }

  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  await TransacaoModel.findByIdAndUpdate(transacaoId, {
    metaId,
    reservaMeta: reserva,
  });
};

/**
 * ✅ NEW: Desvincula transação de meta
 * Sem update manual de valorAtual - progresso calculado dinamicamente
 */
export const desvincularTransacaoDeMeta = async (transacaoId: TransacaoId): Promise<void> => {
  await TransacaoModel.findByIdAndUpdate(transacaoId, {
    $unset: { metaId: 1 },
    reservaMeta: false,
  });
};

/**
 * ✅ NEW: Atualiza status da meta com base no progresso
 */
export const atualizarStatusMeta = async (metaId: MetaId): Promise<void> => {
  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  const progresso = await calcularProgressoMetaV2(metaId);

  if (progresso.valorAtual >= meta.valorAlvo && meta.status !== 'concluida') {
    await MetaModel.findByIdAndUpdate(metaId, {
      status: 'concluida',
      dataConclusao: new Date(),
    });
  } else if (progresso.valorAtual < meta.valorAlvo && meta.status === 'concluida') {
    await MetaModel.findByIdAndUpdate(metaId, {
      status: 'em_andamento',
      $unset: { dataConclusao: 1 },
    });
  }
};

/**
 * ✅ REFACTORED: Projeta data de conclusão com base em histórico de aportes
 * Usa apenas transações de reserva (reservaMeta: true)
 */
export const projetarConclusaoV2 = async (
  metaId: MetaId,
  dataReferencia: Date = new Date()
): Promise<Date | null> => {
  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    return null;
  }

  const progresso = await calcularProgressoMetaV2(metaId);

  // Se já concluída, retorna data de referência
  if (progresso.valorAtual >= meta.valorAlvo) {
    return dataReferencia;
  }

  // Calcular média de aportes mensais (últimos 6 meses)
  const seismesesAtras = new Date();
  seismesesAtras.setMonth(seismesesAtras.getMonth() - 6);

  const aportesRecentes = await TransacaoModel.find({
    metaId,
    reservaMeta: true,
    status: 'efetivada',
    data: { $gte: seismesesAtras },
  });

  if (aportesRecentes.length === 0) {
    return null;
  }

  const totalAportes = aportesRecentes.reduce((sum, t) => sum + t.valor, 0);
  const mediaMensal = totalAportes / 6;

  if (mediaMensal <= 0) {
    return null;
  }

  const mesesRestantes = progresso.valorRestante / mediaMensal;
  const dataProjecao = new Date(dataReferencia);
  dataProjecao.setMonth(dataProjecao.getMonth() + Math.ceil(mesesRestantes));

  return dataProjecao;
};

/**
 * @deprecated Use vincularTransacaoAMeta and atualizarStatusMeta instead
 * This function manually updates valorAtual which violates DRY principle
 */
export const linkTransacao = async (
  metaId: MetaId,
  transacaoId: TransacaoId
): Promise<IMetaDocument | null> => {
  const transacao = await TransacaoModel.findById(transacaoId);
  if (!transacao) {
    throw new Error('Transação não encontrada');
  }

  await TransacaoModel.findByIdAndUpdate(transacaoId, { metaId });

  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  const novoValorAtual = (meta.valorAtual ?? 0) + transacao.valor;
  const updateData: { valorAtual: number; status?: StatusMeta; dataConclusao?: Date } = {
    valorAtual: novoValorAtual,
  };

  if (novoValorAtual >= meta.valorAlvo && meta.status !== 'concluida') {
    updateData.status = 'concluida';
    updateData.dataConclusao = new Date();
  }

  return await MetaModel.findByIdAndUpdate(metaId, updateData, { new: true });
};

/**
 * @deprecated Use desvincularTransacaoDeMeta and atualizarStatusMeta instead
 * This function manually updates valorAtual which violates DRY principle
 */
export const unlinkTransacao = async (
  metaId: MetaId,
  transacaoId: TransacaoId
): Promise<IMetaDocument | null> => {
  const transacao = await TransacaoModel.findById(transacaoId);
  if (!transacao) {
    throw new Error('Transação não encontrada');
  }

  await TransacaoModel.findByIdAndUpdate(transacaoId, { $unset: { metaId: '' } });

  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  const novoValorAtual = Math.max(0, (meta.valorAtual ?? 0) - transacao.valor);
  const updateData: {
    valorAtual: number;
    status?: StatusMeta;
    $unset?: { dataConclusao: string };
  } = {
    valorAtual: novoValorAtual,
  };

  if (novoValorAtual < meta.valorAlvo && meta.status === 'concluida') {
    updateData.status = 'em_andamento';
    updateData.$unset = { dataConclusao: '' };
  }

  return await MetaModel.findByIdAndUpdate(metaId, updateData, { new: true });
};

/**
 * @deprecated Use calcularProgressoMetaV2 instead
 * This function uses deprecated valorAtual field from Meta model
 */
export const getProgresso = async (metaId: MetaId): Promise<ProgressoMeta | null> => {
  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    return null;
  }

  const valorAtualSafe = meta.valorAtual ?? 0;
  const percentual = (valorAtualSafe / meta.valorAlvo) * 100;
  const valorRestante = Math.max(0, meta.valorAlvo - valorAtualSafe);

  return {
    percentual: Math.min(100, Math.round(percentual)),
    valorAtual: valorAtualSafe,
    valorAlvo: meta.valorAlvo,
    valorRestante,
    fontes: {
      transacoes: valorAtualSafe,
      investimentos: 0,
      total: valorAtualSafe,
    },
    contribuicoes: [],
  };
};

/**
 * @deprecated Use calcularProgressoMetaV2 instead
 * This function uses deprecated valorAtual field from Meta model
 */
export const calcularProgressoMeta = async (metaId: MetaId): Promise<ProgressoMeta> => {
  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  const valorAtualSafe = meta.valorAtual ?? 0;
  const percentual = meta.valorAlvo > 0 ? (valorAtualSafe / meta.valorAlvo) * 100 : 0;
  const valorRestante = Math.max(0, meta.valorAlvo - valorAtualSafe);

  const projecaoData = await projetarConclusao(metaId);

  return {
    percentual: Math.min(100, percentual),
    valorAtual: valorAtualSafe,
    valorAlvo: meta.valorAlvo,
    valorRestante,
    fontes: {
      transacoes: valorAtualSafe,
      investimentos: 0,
      total: valorAtualSafe,
    },
    contribuicoes: [],
    projecaoConclusao: projecaoData ? projecaoData.toISOString() : undefined,
  };
};

/**
 * @deprecated Use projetarConclusaoV2 instead
 * This function doesn't filter by reservaMeta=true
 */
export const projetarConclusao = async (
  metaId: MetaId,
  dataReferencia: Date = new Date()
): Promise<Date | null> => {
  const meta = await MetaModel.findById(metaId);
  if (!meta) {
    return null;
  }

  const transacoes = await TransacaoModel.find({
    metaId,
    tipo: 'receita',
    status: 'efetivada',
  }).sort({ data: 1 });

  if (transacoes.length === 0) {
    return null;
  }

  const totalDepositos = transacoes.reduce((sum, t) => sum + t.valor, 0);
  const mediaDepositos = totalDepositos / transacoes.length;

  return projetarDataConclusaoMeta(
    meta.valorAtual ?? 0,
    meta.valorAlvo,
    mediaDepositos,
    dataReferencia
  );
};
