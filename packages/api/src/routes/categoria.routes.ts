import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { CategoriaId, UsuarioId } from '../models/types/branded-ids';
import {
  createCategoriaUsuario,
  deleteCategoriaUsuario,
  getCategoriasByUsuario,
  getCategoriaUsuarioById,
  setDefaultCategoriaUsuario,
  updateCategoriaUsuario,
} from '../services/categoria-usuario.service';

type CreateCategoriaBody = {
  nome: string;
  descricao: string;
};

type UpdateCategoriaBody = Partial<CreateCategoriaBody>;

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

const getUserId = (request: AuthenticatedRequest): UsuarioId | null => {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
};

const handleCreateCategoria = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateCategoriaBody;

  try {
    const categoria = await createCategoriaUsuario({
      nome: body.nome,
      descricao: body.descricao,
      usuarioId,
    });

    reply.status(201).send({
      success: true,
      message: 'Categoria criada com sucesso',
      data: {
        _id: categoria._id,
        nome: categoria.nomeOverride,
        descricao: categoria.descricaoOverride,
        isDefault: categoria.isDefault,
        padrao: false,
        createdAt: categoria.createdAt,
        updatedAt: categoria.updatedAt,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao criar categoria',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListCategorias = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const categorias = await getCategoriasByUsuario(usuarioId);

    const formatted = categorias.map((cat) => ({
      _id: cat._id,
      nome: cat.nome,
      descricao: cat.descricao,
      isDefault: cat.isDefault,
      padrao: cat.isTemplate,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
    }));

    reply.status(200).send({
      success: true,
      data: formatted,
      total: formatted.length,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar categorias',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetCategoria = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };

  try {
    const categoria = await getCategoriaUsuarioById(new Types.ObjectId(id) as CategoriaId);

    if (!categoria) {
      reply.status(404).send({ error: 'Categoria não encontrada' });
      return;
    }

    const populated = categoria.populated('templateId');
    const template = populated ? (categoria.templateId as any) : null;

    reply.status(200).send({
      success: true,
      data: {
        _id: categoria._id,
        nome: categoria.nomeOverride || template?.nome,
        descricao: categoria.descricaoOverride || template?.descricao,
        isDefault: categoria.isDefault,
        padrao: !!categoria.templateId,
        createdAt: categoria.createdAt,
        updatedAt: categoria.updatedAt,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar categoria',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateCategoria = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };
  const body = request.body as UpdateCategoriaBody;

  try {
    const categoria = await updateCategoriaUsuario(new Types.ObjectId(id) as CategoriaId, {
      nome: body.nome,
      descricao: body.descricao,
    });

    if (!categoria) {
      reply.status(404).send({ error: 'Categoria não encontrada' });
      return;
    }

    const populated = categoria.populated('templateId');
    const template = populated ? (categoria.templateId as any) : null;

    reply.status(200).send({
      success: true,
      message: 'Categoria atualizada com sucesso',
      data: {
        _id: categoria._id,
        nome: categoria.nomeOverride || template?.nome,
        descricao: categoria.descricaoOverride || template?.descricao,
        isDefault: categoria.isDefault,
        padrao: !!categoria.templateId,
        createdAt: categoria.createdAt,
        updatedAt: categoria.updatedAt,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar categoria',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteCategoria = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const deleted = await deleteCategoriaUsuario(new Types.ObjectId(id) as CategoriaId, usuarioId);

    if (!deleted) {
      reply.status(404).send({ error: 'Categoria não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Categoria deletada com sucesso',
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('template')) {
      reply.status(400).send({ error: error.message });
      return;
    }

    reply.status(500).send({
      error: 'Erro ao deletar categoria',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleSetDefaultCategoria = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const categoria = await setDefaultCategoriaUsuario(
      new Types.ObjectId(id) as CategoriaId,
      usuarioId
    );

    if (!categoria) {
      reply.status(404).send({ error: 'Categoria não encontrada' });
      return;
    }

    const populated = categoria.populated('templateId');
    const template = populated ? (categoria.templateId as any) : null;

    reply.status(200).send({
      success: true,
      message: 'Categoria definida como padrão com sucesso',
      data: {
        _id: categoria._id,
        nome: categoria.nomeOverride || template?.nome,
        descricao: categoria.descricaoOverride || template?.descricao,
        isDefault: categoria.isDefault,
        padrao: !!categoria.templateId,
        createdAt: categoria.createdAt,
        updatedAt: categoria.updatedAt,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao definir categoria como padrão',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const categoriaRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.post('/categorias', { preHandler: authMiddleware }, handleCreateCategoria);
  fastify.get('/categorias', { preHandler: authMiddleware }, handleListCategorias);
  fastify.get('/categorias/:id', { preHandler: authMiddleware }, handleGetCategoria);
  fastify.put('/categorias/:id', { preHandler: authMiddleware }, handleUpdateCategoria);
  fastify.patch(
    '/categorias/:id/default',
    { preHandler: authMiddleware },
    handleSetDefaultCategoria
  );
  fastify.delete('/categorias/:id', { preHandler: authMiddleware }, handleDeleteCategoria);
};
