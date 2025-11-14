import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { authMiddleware } from '../middleware/auth.middleware';
import {
  type CreatePlanDTO,
  createPlan,
  getAllPlans,
  getAllPlansAdmin,
  type UpdatePlanDTO,
  updatePlan,
} from '../services/plan.service';

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

const handleGetPlans = async (_request: FastifyRequest, reply: FastifyReply): Promise<void> => {
  try {
    const plans = await getAllPlans();

    reply.send({
      success: true,
      data: plans,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar planos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetPlansAdmin = async (
  _request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const plans = await getAllPlansAdmin();

    reply.send({
      success: true,
      data: plans,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar planos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleCreatePlan = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const data = request.body as CreatePlanDTO;
    const plan = await createPlan(data);

    reply.status(201).send({
      success: true,
      message: 'Plano criado com sucesso',
      data: plan,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao criar plano',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdatePlan = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { key } = request.params as { key: string };
    const data = request.body as UpdatePlanDTO;

    const plan = await updatePlan(key as any, data);

    if (!plan) {
      reply.status(404).send({
        error: 'Plano não encontrado',
      });
      return;
    }

    reply.send({
      success: true,
      message: 'Plano atualizado com sucesso',
      data: plan,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar plano',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export async function planRoutes(fastify: FastifyInstance) {
  fastify.get('/plans', handleGetPlans);

  fastify.get('/admin/plans', { preHandler: authMiddleware }, handleGetPlansAdmin);

  fastify.post('/admin/plans', { preHandler: authMiddleware }, handleCreatePlan);

  fastify.patch('/admin/plans/:key', { preHandler: authMiddleware }, handleUpdatePlan);
}
