import type { FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import type { UsuarioId } from '../models/types/branded-ids';
import { checkUsageLimit } from '../services/subscription.service';

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

type ResourceType = string;

export function createUsageTrackingMiddleware(resource: ResourceType) {
  return async (request: AuthenticatedRequest, reply: FastifyReply) => {
    if (request.method !== 'POST') {
      return;
    }

    if (!request.user?.userId) {
      return;
    }

    const userId = new Types.ObjectId(request.user.userId) as UsuarioId;

    try {
      const limitCheck = await checkUsageLimit(userId, resource);

      if (!limitCheck.canAdd) {
        reply.status(403).send({
          error: 'Limite de uso atingido',
          message: limitCheck.message,
          upgradeRequired: true,
        });
        return;
      }
    } catch (error) {
      request.log.error({ error }, 'Erro ao verificar limite de uso');
    }
  };
}

export const trackTransactionUsage = createUsageTrackingMiddleware('transactions');
export const trackAccountUsage = createUsageTrackingMiddleware('accounts');
export const trackCreditCardUsage = createUsageTrackingMiddleware('creditCards');
export const trackLoanUsage = createUsageTrackingMiddleware('loans');
export const trackBoletoUsage = createUsageTrackingMiddleware('boletos');
export const trackCategoryUsage = createUsageTrackingMiddleware('categories');
export const trackBudgetUsage = createUsageTrackingMiddleware('budgets');
export const trackGoalUsage = createUsageTrackingMiddleware('goals');
