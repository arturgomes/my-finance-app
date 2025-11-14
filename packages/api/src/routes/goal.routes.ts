import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { StatusMeta } from '../models/meta.model';
import type { CategoriaId, MetaId, TransacaoId, UsuarioId } from '../models/types/branded-ids';
import {
  atualizarStatusMeta,
  type CreateMetaDTO,
  calcularProgressoMetaV2,
  createMeta,
  deleteMeta,
  desvincularTransacaoDeMeta,
  getMetaById,
  getMetasByUser,
  type MetaFilters,
  type UpdateMetaDTO,
  updateMeta,
  vincularTransacaoAMeta,
} from '../services/goals.service';

type CreateGoalBody = {
  descricao: string;
  valorAlvo: number;
  dataInicio: string;
  dataAlvo: string;
  categoriaId?: string;
  observacoes?: string;
};

type UpdateGoalBody = {
  descricao?: string;
  valorAlvo?: number;
  dataInicio?: string;
  dataAlvo?: string;
  categoriaId?: string;
  observacoes?: string;
  status?: StatusMeta;
};

type ListGoalsQuery = {
  status?: StatusMeta;
};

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

const handleCreateGoal = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateGoalBody;

  const data: CreateMetaDTO = {
    descricao: body.descricao,
    valorAlvo: body.valorAlvo,
    dataInicio: new Date(body.dataInicio),
    dataAlvo: new Date(body.dataAlvo),
    usuarioId,
    categoriaId: body.categoriaId
      ? (new Types.ObjectId(body.categoriaId) as CategoriaId)
      : undefined,
    observacoes: body.observacoes,
  };

  try {
    const goal = await createMeta(data);

    reply.status(201).send({
      success: true,
      message: 'Meta criada com sucesso',
      goal,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao criar meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListGoals = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListGoalsQuery;
  const filters: MetaFilters = {};

  if (query.status) {
    filters.status = query.status;
  }

  try {
    const goals = await getMetasByUser(usuarioId, filters);

    reply.status(200).send({
      success: true,
      goals,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar metas',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetGoal = async (request: AuthenticatedRequest, reply: FastifyReply): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const goal = await getMetaById(new Types.ObjectId(id) as MetaId);

    if (!goal) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    if (goal.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    reply.status(200).send({
      success: true,
      goal,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateGoal = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as UpdateGoalBody;

  try {
    const existingGoal = await getMetaById(new Types.ObjectId(id) as MetaId);

    if (!existingGoal) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    if (existingGoal.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const data: UpdateMetaDTO = {
      descricao: body.descricao,
      valorAlvo: body.valorAlvo,
      dataInicio: body.dataInicio ? new Date(body.dataInicio) : undefined,
      dataAlvo: body.dataAlvo ? new Date(body.dataAlvo) : undefined,
      categoriaId: body.categoriaId
        ? (new Types.ObjectId(body.categoriaId) as CategoriaId)
        : undefined,
      observacoes: body.observacoes,
    };

    const updated = await updateMeta(new Types.ObjectId(id) as MetaId, data);

    reply.status(200).send({
      success: true,
      message: 'Meta atualizada com sucesso',
      goal: updated,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteGoal = async (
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
    const existingGoal = await getMetaById(new Types.ObjectId(id) as MetaId);

    if (!existingGoal) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    if (existingGoal.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const deleted = await deleteMeta(new Types.ObjectId(id) as MetaId);

    if (!deleted) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Meta deletada com sucesso',
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao deletar meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetGoalProgress = async (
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
    const goal = await getMetaById(new Types.ObjectId(id) as MetaId);

    if (!goal) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    if (goal.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const progress = await calcularProgressoMetaV2(new Types.ObjectId(id) as MetaId);

    reply.status(200).send(progress);
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao calcular progresso da meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleLinkTransaction = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id, transacaoId } = request.params as { id: string; transacaoId: string };
  const body = (request.body || {}) as { reserva?: boolean };

  try {
    const goal = await getMetaById(new Types.ObjectId(id) as MetaId);

    if (!goal) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    if (goal.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    await vincularTransacaoAMeta(
      new Types.ObjectId(transacaoId) as TransacaoId,
      new Types.ObjectId(id) as MetaId,
      body.reserva ?? true
    );

    await atualizarStatusMeta(new Types.ObjectId(id) as MetaId);

    const updatedGoal = await getMetaById(new Types.ObjectId(id) as MetaId);

    reply.status(200).send({
      success: true,
      message: 'Transação vinculada com sucesso',
      goal: updatedGoal,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao vincular transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUnlinkTransaction = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id, transacaoId } = request.params as { id: string; transacaoId: string };

  try {
    const goal = await getMetaById(new Types.ObjectId(id) as MetaId);

    if (!goal) {
      reply.status(404).send({ error: 'Meta não encontrada' });
      return;
    }

    if (goal.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    await desvincularTransacaoDeMeta(new Types.ObjectId(transacaoId) as TransacaoId);

    await atualizarStatusMeta(new Types.ObjectId(id) as MetaId);

    const updatedGoal = await getMetaById(new Types.ObjectId(id) as MetaId);

    reply.status(200).send({
      success: true,
      message: 'Transação desvinculada com sucesso',
      goal: updatedGoal,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao desvincular transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const goalRoutes = async (app: FastifyInstance): Promise<void> => {
  app.addHook('onRequest', authMiddleware);

  app.post('/', handleCreateGoal);
  app.get('/', handleListGoals);
  app.get('/:id', handleGetGoal);
  app.put('/:id', handleUpdateGoal);
  app.delete('/:id', handleDeleteGoal);
  app.get('/:id/progress', handleGetGoalProgress);
  app.post('/:id/link/:transacaoId', handleLinkTransaction);
  app.delete('/:id/link/:transacaoId', handleUnlinkTransaction);
};
