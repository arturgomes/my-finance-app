import type { ClientSession } from 'mongoose';
import { CategoriaModel } from '../models/categoria.model';
import { CategoriaTemplateModel } from '../models/categoria-template.model';
import { CategoriaUsuarioModel } from '../models/categoria-usuario.model';
import type { CategoriaId, UsuarioId } from '../models/types/branded-ids';

export type CategoriaInfo = {
  _id: CategoriaId;
  nome: string;
  descricao: string;
  isTemplate: boolean;
};

/**
 * Busca todas as categorias disponíveis para um usuário (templates + personalizadas)
 * Retorna um Map<nome_lowercase, CategoriaId> para lookup rápido
 */
export const getCategoriasMapByUsuario = async (
  usuarioId: UsuarioId,
  session?: ClientSession
): Promise<Map<string, CategoriaId>> => {
  let query = CategoriaUsuarioModel.find({
    usuarioId,
    ativo: true,
  }).populate('templateId');

  if (session) {
    query = query.session(session);
  }

  const categoriasUsuario = await query;

  const map = new Map<string, CategoriaId>();

  for (const cat of categoriasUsuario) {
    const populated = cat.populated('templateId');
    const template = populated ? (cat.templateId as any) : null;

    const nome = cat.nomeOverride || template?.nome;
    if (nome) {
      map.set(nome.toLowerCase().trim(), cat._id as CategoriaId);
    }
  }

  return map;
};

/**
 * Busca uma categoria pelo nome (case-insensitive)
 * Prioriza categorias do usuário sobre templates
 */
export const getCategoriaByNome = async (
  nome: string,
  usuarioId: UsuarioId,
  session?: ClientSession
): Promise<CategoriaInfo | null> => {
  const normalizedNome = nome.toLowerCase().trim();

  let query = CategoriaUsuarioModel.find({
    usuarioId,
    ativo: true,
  }).populate('templateId');

  if (session) {
    query = query.session(session);
  }

  const categoriasUsuario = await query;

  for (const cat of categoriasUsuario) {
    const populated = cat.populated('templateId');
    const template = populated ? (cat.templateId as any) : null;

    const catNome = cat.nomeOverride || template?.nome;
    const catDescricao = cat.descricaoOverride || template?.descricao;

    if (catNome?.toLowerCase().trim() === normalizedNome) {
      return {
        _id: cat._id as CategoriaId,
        nome: catNome,
        descricao: catDescricao || '',
        isTemplate: !!cat.templateId,
      };
    }
  }

  return null;
};

/**
 * Busca a categoria "Não Categorizado" do usuário
 * Fallback para categoria padrão antiga se novo sistema não tiver
 */
export const getNaoCategorizado = async (
  usuarioId: UsuarioId,
  session?: ClientSession
): Promise<CategoriaId | null> => {
  // Tenta novo sistema primeiro
  let query = CategoriaUsuarioModel.find({
    usuarioId,
    ativo: true,
  }).populate('templateId');

  if (session) {
    query = query.session(session);
  }

  const categoriasUsuario = await query;

  for (const cat of categoriasUsuario) {
    const populated = cat.populated('templateId');
    const template = populated ? (cat.templateId as any) : null;
    const nome = cat.nomeOverride || template?.nome;

    if (nome?.toLowerCase().includes('não categorizado')) {
      return cat._id as CategoriaId;
    }
  }

  // Fallback: sistema antigo
  const oldQuery = CategoriaModel.findOne({
    $or: [
      { usuarioId, nome: 'Não Categorizado' },
      { padrao: true, nome: 'Não Categorizado' },
    ],
  });

  const oldCategoria = session ? await oldQuery.session(session) : await oldQuery;
  return oldCategoria?._id as CategoriaId | null;
};

/**
 * Busca todas as informações das categorias do usuário
 */
export const getCategoriasInfoByUsuario = async (
  usuarioId: UsuarioId,
  session?: ClientSession
): Promise<CategoriaInfo[]> => {
  const query = CategoriaUsuarioModel.find({
    usuarioId,
    ativo: true,
  }).populate('templateId');

  const categoriasUsuario = session ? await query.session(session) : await query;

  return categoriasUsuario.map((cat) => {
    const populated = cat.populated('templateId');
    const template = populated ? (cat.templateId as any) : null;

    return {
      _id: cat._id as CategoriaId,
      nome: cat.nomeOverride || template?.nome || 'Sem nome',
      descricao: cat.descricaoOverride || template?.descricao || '',
      isTemplate: !!cat.templateId,
    };
  });
};

/**
 * Migra automaticamente um usuário do sistema antigo para o novo
 * Associa todos os templates ativos ao usuário
 */
export const ensureUserHasCategories = async (usuarioId: UsuarioId): Promise<number> => {
  const existingCount = await CategoriaUsuarioModel.countDocuments({
    usuarioId,
    ativo: true,
  });

  // Se já tem categorias, não faz nada
  if (existingCount > 0) {
    return existingCount;
  }

  // Associa todos os templates
  const templates = await CategoriaTemplateModel.find({ ativo: true });
  let created = 0;

  for (const template of templates) {
    await CategoriaUsuarioModel.create({
      usuarioId,
      templateId: template._id,
      isDefault: false,
      ativo: true,
    });
    created++;
  }

  return created;
};
