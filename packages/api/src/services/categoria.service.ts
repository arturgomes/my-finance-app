import { CategoriaModel, type ICategoriaDocument } from '../models/categoria.model';
import type { CategoriaId, UsuarioId } from '../models/types/branded-ids';

export type CreateCategoriaDTO = {
  nome: string;
  descricao: string;
  usuarioId?: UsuarioId;
};

export type UpdateCategoriaDTO = {
  nome?: string;
  descricao?: string;
};

export type CategoriaFilters = {
  usuarioId?: UsuarioId;
  padrao?: boolean;
};

export const createCategoria = async (data: CreateCategoriaDTO): Promise<ICategoriaDocument> => {
  return await CategoriaModel.create({
    ...data,
    padrao: false,
  });
};

export const getCategoriaById = async (id: CategoriaId): Promise<ICategoriaDocument | null> => {
  return await CategoriaModel.findById(id);
};

export const listCategorias = async (
  filters: CategoriaFilters = {}
): Promise<ICategoriaDocument[]> => {
  const query = CategoriaModel.find();

  if (filters.usuarioId !== undefined) {
    query.where('usuarioId').equals(filters.usuarioId);
  }

  if (filters.padrao !== undefined) {
    query.where('padrao').equals(filters.padrao);
  }

  return await query.sort({ nome: 1 }).exec();
};

export const updateCategoria = async (
  id: CategoriaId,
  data: UpdateCategoriaDTO
): Promise<ICategoriaDocument | null> => {
  return await CategoriaModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

export const deleteCategoria = async (id: CategoriaId, usuarioId: UsuarioId): Promise<boolean> => {
  const categoria = await CategoriaModel.findById(id);

  if (!categoria) {
    return false;
  }

  if (categoria.padrao) {
    throw new Error('Não é possível deletar categorias padrão');
  }

  const categoriaPadrao = await CategoriaModel.findOne({ padrao: true, nome: 'Não Categorizado' });

  if (!categoriaPadrao) {
    throw new Error('Categoria padrão "Não Categorizado" não encontrada');
  }

  const { TransacaoModel } = await import('../models/transacao.model');
  await TransacaoModel.updateMany(
    { categoriaId: id, usuarioId },
    { $set: { categoriaId: categoriaPadrao._id } }
  );

  await CategoriaModel.findByIdAndDelete(id);
  return true;
};

export const getCategoriasByUsuario = async (
  usuarioId: UsuarioId
): Promise<ICategoriaDocument[]> => {
  return await CategoriaModel.find({
    $or: [{ usuarioId }, { padrao: true }],
  }).sort({ nome: 1 });
};

export const setDefaultCategoria = async (
  id: CategoriaId,
  usuarioId: UsuarioId
): Promise<ICategoriaDocument | null> => {
  const categoria = await CategoriaModel.findById(id);

  if (!categoria) {
    return null;
  }

  if (categoria.usuarioId && !categoria.usuarioId.equals(usuarioId)) {
    throw new Error('Você não tem permissão para definir esta categoria como padrão');
  }

  await CategoriaModel.updateMany({ usuarioId, isDefault: true }, { $set: { isDefault: false } });

  return await CategoriaModel.findByIdAndUpdate(
    id,
    { $set: { isDefault: true } },
    { new: true, runValidators: true }
  );
};
