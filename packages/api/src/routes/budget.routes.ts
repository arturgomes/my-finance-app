import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { CategoriaId, OrcamentoId, UsuarioId } from '../models/types/branded-ids';
import {
  type CreateOrcamentoDTO,
  calcularConsumoOrcamento,
  createOrcamento,
  deleteOrcamento,
  getOrcamentoById,
  getOrcamentosByUser,
  type OrcamentoFilters,
  updateLimite,
} from '../services/budgets.service';

type CreateBudgetBody = {
  categoriaId: string;
  mes: number;
  ano: number;
  limite: number;
};

type UpdateBudgetBody = {
  limite: number;
};

type ListBudgetsQuery = {
  mes?: string;
  ano?: string;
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

const handleCreateBudget = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateBudgetBody;

  const data: CreateOrcamentoDTO = {
    categoriaId: new Types.ObjectId(body.categoriaId) as CategoriaId,
    usuarioId,
    limite: body.limite,
    mes: body.mes,
    ano: body.ano,
  };

  try {
    const budget = await createOrcamento(data);

    reply.status(201).send({
      success: true,
      message: 'Orçamento criado com sucesso',
      budget,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao criar orçamento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListBudgets = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListBudgetsQuery;
  const filters: OrcamentoFilters = {};

  if (query.mes) {
    filters.mes = Number(query.mes);
  }

  if (query.ano) {
    filters.ano = Number(query.ano);
  }

  try {
    const budgets = await getOrcamentosByUser(usuarioId, filters);

    reply.status(200).send({
      success: true,
      budgets,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar orçamentos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetBudget = async (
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
    const budget = await getOrcamentoById(new Types.ObjectId(id) as OrcamentoId);

    if (!budget) {
      reply.status(404).send({ error: 'Orçamento não encontrado' });
      return;
    }

    if (budget.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    reply.status(200).send({
      success: true,
      budget,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar orçamento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateBudget = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as UpdateBudgetBody;

  try {
    const existingBudget = await getOrcamentoById(new Types.ObjectId(id) as OrcamentoId);

    if (!existingBudget) {
      reply.status(404).send({ error: 'Orçamento não encontrado' });
      return;
    }

    if (existingBudget.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const updated = await updateLimite(new Types.ObjectId(id) as OrcamentoId, body.limite);

    reply.status(200).send({
      success: true,
      message: 'Orçamento atualizado com sucesso',
      budget: updated,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar orçamento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteBudget = async (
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
    const deleted = await deleteOrcamento(new Types.ObjectId(id) as OrcamentoId, usuarioId);

    if (!deleted) {
      reply.status(404).send({ error: 'Orçamento não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Orçamento deletado com sucesso',
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao deletar orçamento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetBudgetConsumption = async (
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
    const budget = await getOrcamentoById(new Types.ObjectId(id) as OrcamentoId);

    if (!budget) {
      reply.status(404).send({ error: 'Orçamento não encontrado' });
      return;
    }

    if (budget.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const consumption = await calcularConsumoOrcamento(new Types.ObjectId(id) as OrcamentoId);

    reply.status(200).send(consumption);
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao calcular consumo do orçamento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const budgetRoutes = async (app: FastifyInstance): Promise<void> => {
  app.addHook('onRequest', authMiddleware);

  app.post('/', handleCreateBudget);
  app.get('/', handleListBudgets);
  app.get('/:id', handleGetBudget);
  app.put('/:id', handleUpdateBudget);
  app.delete('/:id', handleDeleteBudget);
  app.get('/:id/consumption', handleGetBudgetConsumption);
};
