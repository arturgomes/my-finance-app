import type { BillingCycle, SubscriptionStatus } from '@my-billings/shared';
import { PlanModel } from '../models/plan.model';
import { SubscriptionModel } from '../models/subscription.model';
import type { PlanId, SubscriptionId, UsuarioId } from '../models/types/branded-ids';
import { UsuarioModel } from '../models/usuario.model';

export async function getSubscriptionByUserId(userId: UsuarioId) {
  return await SubscriptionModel.findOne({ userId, status: 'active' }).populate('planId');
}

export async function getSubscriptionById(id: SubscriptionId) {
  return await SubscriptionModel.findById(id).populate('planId');
}

export type CreateSubscriptionDTO = {
  userId: UsuarioId;
  planId: PlanId;
  status?: SubscriptionStatus;
  billingCycle?: BillingCycle;
  trialEndsAt?: Date;
};

export async function createSubscription(data: CreateSubscriptionDTO) {
  const subscription = await SubscriptionModel.create({
    ...data,
    startDate: new Date(),
    usageResetAt: new Date(),
  });

  const plan = await PlanModel.findById(data.planId);
  if (plan) {
    await UsuarioModel.findByIdAndUpdate(data.userId, {
      subscriptionId: subscription._id,
      currentPlan: plan.key,
    });
  }

  return subscription;
}

export type UpdateSubscriptionDTO = {
  status?: SubscriptionStatus;
  planId?: PlanId;
  billingCycle?: BillingCycle;
  endDate?: Date;
  trialEndsAt?: Date;
};

export async function updateSubscription(id: SubscriptionId, data: UpdateSubscriptionDTO) {
  const subscription = await SubscriptionModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (data.planId && subscription) {
    const plan = await PlanModel.findById(data.planId);
    if (plan) {
      await UsuarioModel.findByIdAndUpdate(subscription.userId, {
        currentPlan: plan.key,
      });
    }
  }

  return subscription;
}

export async function upgradeSubscription(
  userId: UsuarioId,
  planKey: string,
  billingCycle: BillingCycle
) {
  const plan = await PlanModel.findOne({ key: planKey });

  if (!plan) {
    throw new Error('Plano não encontrado');
  }

  const currentSubscription = await getSubscriptionByUserId(userId);

  if (currentSubscription) {
    return await updateSubscription(currentSubscription._id, {
      planId: plan._id,
      billingCycle,
      status: 'active',
    });
  }

  return await createSubscription({
    userId,
    planId: plan._id,
    billingCycle,
    status: 'active',
  });
}

export async function getUsageStats(userId: UsuarioId) {
  const subscription = await getSubscriptionByUserId(userId);

  if (!subscription || !subscription.planId) {
    return null;
  }

  const planData =
    typeof subscription.planId === 'object' &&
    subscription.planId !== null &&
    'limits' in subscription.planId
      ? subscription.planId
      : await PlanModel.findById(subscription.planId);

  if (!planData || !('limits' in planData)) {
    return null;
  }

  const usage = subscription.usage;
  const limits = planData.limits as {
    maxTransactions: number;
    maxAccounts: number;
    maxCreditCards: number;
    maxLoans: number;
    maxBoletos: number;
    maxInvestments: number;
    maxCategories: number;
    maxBudgets: number;
    maxGoals: number;
    dataRetentionMonths: number;
  };

  const calculatePercentage = (used: number, limit: number): number => {
    if (limit === -1) return 0;
    return Math.round((used / limit) * 100);
  };

  const percentage: Record<string, number> = {
    transactions: calculatePercentage(usage.transactions, limits.maxTransactions),
    accounts: calculatePercentage(usage.accounts, limits.maxAccounts),
    creditCards: calculatePercentage(usage.creditCards, limits.maxCreditCards),
    loans: calculatePercentage(usage.loans, limits.maxLoans),
    boletos: calculatePercentage(usage.boletos, limits.maxBoletos),
    investments: calculatePercentage(usage.investments, limits.maxInvestments),
    categories: calculatePercentage(usage.categories, limits.maxCategories),
    budgets: calculatePercentage(usage.budgets, limits.maxBudgets),
    goals: calculatePercentage(usage.goals, limits.maxGoals),
  };

  const warnings = Object.entries(percentage)
    .filter(([_, pct]) => pct >= 50 && pct < 100)
    .map(([resource, pct]) => ({
      resource,
      message: `Você está usando ${pct}% do limite de ${resource}`,
      severity: pct >= 80 ? ('critical' as const) : ('warning' as const),
    }));

  return {
    usage,
    limits,
    percentage,
    warnings,
  };
}

export async function incrementUsage(
  userId: UsuarioId,
  resource: keyof typeof SubscriptionModel.schema.obj.usage
) {
  const subscription = await getSubscriptionByUserId(userId);

  if (!subscription) {
    return;
  }

  const updateField = `usage.${resource}`;
  await SubscriptionModel.findByIdAndUpdate(subscription._id, {
    $inc: { [updateField]: 1 },
  });
}

export async function checkUsageLimit(
  userId: UsuarioId,
  resource: string
): Promise<{ canAdd: boolean; message?: string }> {
  const subscription = await getSubscriptionByUserId(userId);

  if (!subscription) {
    return { canAdd: false, message: 'Assinatura não encontrada' };
  }

  const planData =
    typeof subscription.planId === 'object' &&
    subscription.planId !== null &&
    'limits' in subscription.planId
      ? subscription.planId
      : await PlanModel.findById(subscription.planId);

  if (!planData || !('limits' in planData)) {
    return { canAdd: false, message: 'Plano não encontrado' };
  }

  const limits = planData.limits as Record<string, number>;
  const limitKey = `max${resource.charAt(0).toUpperCase()}${resource.slice(1)}`;
  const limit = limits[limitKey];

  if (limit === -1) {
    return { canAdd: true };
  }

  const usageKey = resource as keyof typeof subscription.usage;
  const currentUsage = subscription.usage[usageKey];

  if (currentUsage >= limit) {
    return {
      canAdd: false,
      message: `Você atingiu o limite de ${limit} ${resource}. Faça upgrade para adicionar mais.`,
    };
  }

  return { canAdd: true };
}

export async function resetMonthlyUsage() {
  const now = new Date();
  const lastMonth = new Date(now);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  const subscriptionsToReset = await SubscriptionModel.find({
    status: 'active',
    billingCycle: 'monthly',
    usageResetAt: { $lte: lastMonth },
  });

  for (const subscription of subscriptionsToReset) {
    await SubscriptionModel.findByIdAndUpdate(subscription._id, {
      usage: {
        transactions: 0,
        accounts: 0,
        creditCards: 0,
        loans: 0,
        boletos: 0,
        investments: 0,
        categories: 0,
        budgets: 0,
        goals: 0,
      },
      usageResetAt: now,
    });
  }

  return subscriptionsToReset.length;
}
