import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { UsuarioId } from '../models/types/branded-ids';
import { getNavigationForUser } from '../services/navigation.service';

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

const handleGetNavigation = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const userId = getUserId(request);

  if (!userId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const navigation = await getNavigationForUser(userId);

    reply.send({
      success: true,
      data: navigation,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar navegação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export async function navigationRoutes(fastify: FastifyInstance) {
  fastify.get('/navigation', { preHandler: authMiddleware }, handleGetNavigation);
}
