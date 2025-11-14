import type { UpgradeSubscriptionRequest } from '@my-billings/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { UsuarioId } from '../models/types/branded-ids';
import {
  getSubscriptionByUserId,
  getUsageStats,
  upgradeSubscription,
} from '../services/subscription.service';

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

const handleGetMySubscription = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const userId = getUserId(request);

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const subscription = await getSubscriptionByUserId(userId);

    if (!subscription) {
      reply.send({
        success: true,
        data: null,
        message: 'Usuário não possui assinatura ativa',
      });
      return;
    }

    reply.send({
      success: true,
      data: subscription,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar assinatura',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetUsage = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const userId = getUserId(request);

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const stats = await getUsageStats(userId);

    if (!stats) {
      reply.status(404).send({
        error: 'Estatísticas de uso não encontradas',
      });
      return;
    }

    reply.send({
      success: true,
      data: stats,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar estatísticas de uso',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

type UpgradeSubscriptionBody = UpgradeSubscriptionRequest;

const handleUpgradeSubscription = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const userId = getUserId(request);

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const { planKey, billingCycle } = request.body as UpgradeSubscriptionBody;

    const subscription = await upgradeSubscription(userId, planKey, billingCycle);

    reply.send({
      success: true,
      message: 'Plano atualizado com sucesso!',
      data: subscription,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar plano',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export async function subscriptionRoutes(fastify: FastifyInstance) {
  fastify.get('/subscriptions/me', { preHandler: authMiddleware }, handleGetMySubscription);

  fastify.get('/subscriptions/usage', { preHandler: authMiddleware }, handleGetUsage);

  fastify.post('/subscriptions/upgrade', { preHandler: authMiddleware }, handleUpgradeSubscription);
}
