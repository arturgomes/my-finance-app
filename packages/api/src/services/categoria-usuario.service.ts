import { CategoriaTemplateModel } from '../models/categoria-template.model';
import {
  CategoriaUsuarioModel,
  type ICategoriaUsuarioDocument,
} from '../models/categoria-usuario.model';
import type { CategoriaId, CategoriaTemplateId, UsuarioId } from '../models/types/branded-ids';

export type CreateCategoriaUsuarioDTO = {
  nome: string;
  descricao: string;
  usuarioId: UsuarioId;
};

export type UpdateCategoriaUsuarioDTO = {
  nome?: string;
  descricao?: string;
};

export type CategoriaResolvedDTO = {
  _id: CategoriaId;
  nome: string;
  descricao: string;
  isTemplate: boolean;
  isDefault: boolean;
  canEdit: boolean;
  canDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export const getCategoriasByUsuario = async (
  usuarioId: UsuarioId
): Promise<CategoriaResolvedDTO[]> => {
  const categoriasUsuario = await CategoriaUsuarioModel.find({
    usuarioId,
    ativo: true,
  }).populate('templateId');

  return categoriasUsuario.map((cat) => {
    const populated = cat.populated('templateId');
    const template = populated ? (cat.templateId as any) : null;

    const nome = cat.nomeOverride || template?.nome || 'Sem nome';
    const descricao = cat.descricaoOverride || template?.descricao || 'Sem descrição';
    const isTemplate = !!cat.templateId;
    const hasOverride = !!(cat.nomeOverride || cat.descricaoOverride);

    return {
      _id: cat._id as CategoriaId,
      nome,
      descricao,
      isTemplate,
      isDefault: cat.isDefault,
      canEdit: true,
      canDelete: !isTemplate || hasOverride,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
    };
  });
};

export const getCategoriaUsuarioById = async (
  id: CategoriaId
): Promise<ICategoriaUsuarioDocument | null> => {
  return await CategoriaUsuarioModel.findById(id).populate('templateId');
};

export const createCategoriaUsuario = async (
  data: CreateCategoriaUsuarioDTO
): Promise<ICategoriaUsuarioDocument> => {
  return await CategoriaUsuarioModel.create({
    usuarioId: data.usuarioId,
    nomeOverride: data.nome,
    descricaoOverride: data.descricao,
    isDefault: false,
    ativo: true,
  });
};

export const updateCategoriaUsuario = async (
  id: CategoriaId,
  data: UpdateCategoriaUsuarioDTO
): Promise<ICategoriaUsuarioDocument | null> => {
  const categoria = await CategoriaUsuarioModel.findById(id);

  if (!categoria) {
    return null;
  }

  if (data.nome !== undefined) {
    categoria.nomeOverride = data.nome;
  }

  if (data.descricao !== undefined) {
    categoria.descricaoOverride = data.descricao;
  }

  return await categoria.save();
};

export const deleteCategoriaUsuario = async (
  id: CategoriaId,
  usuarioId: UsuarioId
): Promise<boolean> => {
  const categoria = await CategoriaUsuarioModel.findById(id);

  if (!categoria) {
    return false;
  }

  if (!categoria.usuarioId.equals(usuarioId)) {
    throw new Error('Você não tem permissão para deletar esta categoria');
  }

  if (categoria.templateId && !categoria.nomeOverride && !categoria.descricaoOverride) {
    throw new Error('Não é possível deletar categorias template sem personalização');
  }

  const categoriaDefault = await CategoriaUsuarioModel.findOne({
    usuarioId,
    nomeOverride: 'Não Categorizado',
  });

  if (!categoriaDefault) {
    throw new Error('Categoria padrão "Não Categorizado" não encontrada');
  }

  const { TransacaoModel } = await import('../models/transacao.model');
  await TransacaoModel.updateMany(
    { categoriaId: id, usuarioId },
    { $set: { categoriaId: categoriaDefault._id } }
  );

  await CategoriaUsuarioModel.findByIdAndDelete(id);
  return true;
};

export const setDefaultCategoriaUsuario = async (
  id: CategoriaId,
  usuarioId: UsuarioId
): Promise<ICategoriaUsuarioDocument | null> => {
  const categoria = await CategoriaUsuarioModel.findById(id);

  if (!categoria) {
    return null;
  }

  if (!categoria.usuarioId.equals(usuarioId)) {
    throw new Error('Você não tem permissão para definir esta categoria como padrão');
  }

  await CategoriaUsuarioModel.updateMany(
    { usuarioId, isDefault: true },
    { $set: { isDefault: false } }
  );

  return await CategoriaUsuarioModel.findByIdAndUpdate(
    id,
    { $set: { isDefault: true } },
    { new: true, runValidators: true }
  );
};

export const associateTemplatesToUser = async (usuarioId: UsuarioId): Promise<number> => {
  const templates = await CategoriaTemplateModel.find({ ativo: true });
  let created = 0;

  for (const template of templates) {
    const exists = await CategoriaUsuarioModel.exists({
      usuarioId,
      templateId: template._id as CategoriaTemplateId,
    });

    if (!exists) {
      await CategoriaUsuarioModel.create({
        usuarioId,
        templateId: template._id,
        isDefault: false,
        ativo: true,
      });
      created++;
    }
  }

  return created;
};
