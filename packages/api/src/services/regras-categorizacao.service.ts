import type {
  CreateRegraCategorizacaoRequest,
  TipoCorrespondencia,
  UpdateRegraCategorizacaoRequest,
} from '@my-billings/shared';
import safeRegex from 'safe-regex';
import { CategoriaModel } from '../models/categoria.model';
import { RegraCategorizacaoModel } from '../models/regra-categorizacao.model';
import type { CategoriaId, RegraCategorizacaoId, UsuarioId } from '../models/types/branded-ids';

const MAX_RULES_PER_USER = 100;

export type RuleFilters = {
  ativo?: boolean;
  categoriaId?: string;
};

const validateRegexPattern = (pattern: string): boolean => {
  try {
    new RegExp(pattern);
    return true;
  } catch {
    return false;
  }
};

const validateRegexSafety = (pattern: string): boolean => {
  if (!safeRegex(pattern)) {
    return false;
  }
  return true;
};

export const createRule = async (
  data: CreateRegraCategorizacaoRequest,
  usuarioId: UsuarioId
): Promise<RegraCategorizacaoId> => {
  const existingRulesCount = await RegraCategorizacaoModel.countDocuments({ usuarioId });

  if (existingRulesCount >= MAX_RULES_PER_USER) {
    throw new Error(`Limite de ${MAX_RULES_PER_USER} regras atingido`);
  }

  const categoria = await CategoriaModel.findById(data.categoriaId);
  if (
    !categoria ||
    !categoria.usuarioId ||
    categoria.usuarioId.toString() !== usuarioId.toString()
  ) {
    throw new Error('Categoria não encontrada');
  }

  const existingRule = await RegraCategorizacaoModel.findOne({
    usuarioId,
    padrao: data.padrao,
  });

  if (existingRule) {
    throw new Error('Regra com este padrão já existe');
  }

  const tipoCorrespondencia: TipoCorrespondencia = data.tipoCorrespondencia || 'contém';

  if (tipoCorrespondencia === 'regex') {
    if (!validateRegexPattern(data.padrao)) {
      throw new Error('Padrão regex inválido');
    }
    if (!validateRegexSafety(data.padrao)) {
      throw new Error('Padrão regex potencialmente perigoso (pode causar ReDoS)');
    }
  }

  const regra = await RegraCategorizacaoModel.create({
    usuarioId,
    padrao: data.padrao,
    categoriaId: data.categoriaId,
    prioridade: data.prioridade || 0,
    ativo: data.ativo !== undefined ? data.ativo : true,
    tipoCorrespondencia,
    observacoes: data.observacoes,
  });

  return regra._id;
};

export const getRuleById = async (
  id: RegraCategorizacaoId,
  usuarioId: UsuarioId
): Promise<{
  id: string;
  padrao: string;
  categoriaId: string;
  prioridade: number;
  ativo: boolean;
  tipoCorrespondencia: TipoCorrespondencia;
  observacoes?: string;
  createdAt: Date;
  updatedAt: Date;
} | null> => {
  const regra = await RegraCategorizacaoModel.findOne({
    _id: id,
    usuarioId,
  }).lean();

  if (!regra) {
    return null;
  }

  return {
    id: regra._id.toString(),
    padrao: regra.padrao,
    categoriaId: regra.categoriaId.toString(),
    prioridade: regra.prioridade,
    ativo: regra.ativo,
    tipoCorrespondencia: regra.tipoCorrespondencia,
    observacoes: regra.observacoes,
    createdAt: regra.createdAt,
    updatedAt: regra.updatedAt,
  };
};

export const getRulesByUser = async (
  usuarioId: UsuarioId,
  filters?: RuleFilters
): Promise<
  Array<{
    id: string;
    padrao: string;
    categoriaId: string;
    prioridade: number;
    ativo: boolean;
    tipoCorrespondencia: TipoCorrespondencia;
    observacoes?: string;
    createdAt: Date;
    updatedAt: Date;
  }>
> => {
  const query: Record<string, unknown> = { usuarioId };

  if (filters?.ativo !== undefined) {
    query.ativo = filters.ativo;
  }

  if (filters?.categoriaId) {
    query.categoriaId = filters.categoriaId;
  }

  const regras = await RegraCategorizacaoModel.find(query).sort({ prioridade: -1 }).lean();

  return regras.map((regra) => ({
    id: regra._id.toString(),
    padrao: regra.padrao,
    categoriaId: regra.categoriaId.toString(),
    prioridade: regra.prioridade,
    ativo: regra.ativo,
    tipoCorrespondencia: regra.tipoCorrespondencia,
    observacoes: regra.observacoes,
    createdAt: regra.createdAt,
    updatedAt: regra.updatedAt,
  }));
};

export const updateRule = async (
  id: RegraCategorizacaoId,
  data: UpdateRegraCategorizacaoRequest,
  usuarioId: UsuarioId
): Promise<void> => {
  const regra = await RegraCategorizacaoModel.findOne({
    _id: id,
    usuarioId,
  });

  if (!regra) {
    throw new Error('Regra não encontrada');
  }

  if (data.categoriaId) {
    const categoria = await CategoriaModel.findById(data.categoriaId);
    if (
      !categoria ||
      !categoria.usuarioId ||
      categoria.usuarioId.toString() !== usuarioId.toString()
    ) {
      throw new Error('Categoria não encontrada');
    }
  }

  if (data.padrao && data.padrao !== regra.padrao) {
    const existingRule = await RegraCategorizacaoModel.findOne({
      usuarioId,
      padrao: data.padrao,
      _id: { $ne: id },
    });

    if (existingRule) {
      throw new Error('Regra com este padrão já existe');
    }
  }

  if (data.tipoCorrespondencia === 'regex') {
    const pattern = data.padrao || regra.padrao;
    if (!validateRegexPattern(pattern)) {
      throw new Error('Padrão regex inválido');
    }
    if (!validateRegexSafety(pattern)) {
      throw new Error('Padrão regex potencialmente perigoso (pode causar ReDoS)');
    }
  }

  if (data.padrao !== undefined) {
    regra.padrao = data.padrao;
  }
  if (data.categoriaId !== undefined) {
    regra.categoriaId = data.categoriaId as unknown as CategoriaId;
  }
  if (data.prioridade !== undefined) {
    regra.prioridade = data.prioridade;
  }
  if (data.ativo !== undefined) {
    regra.ativo = data.ativo;
  }
  if (data.tipoCorrespondencia !== undefined) {
    regra.tipoCorrespondencia = data.tipoCorrespondencia;
  }
  if (data.observacoes !== undefined) {
    regra.observacoes = data.observacoes;
  }

  await regra.save();
};

export const deleteRule = async (id: RegraCategorizacaoId, usuarioId: UsuarioId): Promise<void> => {
  const result = await RegraCategorizacaoModel.deleteOne({
    _id: id,
    usuarioId,
  });

  if (result.deletedCount === 0) {
    throw new Error('Regra não encontrada');
  }
};

export const getRulesForCategorization = async (usuarioId: UsuarioId) => {
  return RegraCategorizacaoModel.find({
    usuarioId,
    ativo: true,
  })
    .sort({ prioridade: -1, createdAt: -1 })
    .lean();
};
