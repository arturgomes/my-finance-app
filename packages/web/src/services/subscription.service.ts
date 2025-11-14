import type {
  BackendPlanKey,
  BillingCycle,
  SubscriptionData,
  UpgradeSubscriptionRequest,
  UpgradeSubscriptionResponse,
} from '@my-billings/shared';
import { api } from './api';

export async function upgradeSubscription(
  planKey: BackendPlanKey,
  billingCycle: BillingCycle = 'monthly'
): Promise<SubscriptionData> {
  const response = await api.post<UpgradeSubscriptionResponse>('/subscriptions/upgrade', {
    planKey,
    billingCycle,
  } satisfies UpgradeSubscriptionRequest);

  return response.data.data;
}
