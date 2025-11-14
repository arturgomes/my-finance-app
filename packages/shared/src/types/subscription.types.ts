export type BillingCycle = 'monthly' | 'yearly';

export type SubscriptionStatus = 'active' | 'trial' | 'expired' | 'canceled' | 'suspended';

export type BackendPlanKey = 'free' | 'pro' | 'business' | 'enterprise';

export type UpgradeSubscriptionRequest = {
  planKey: BackendPlanKey;
  billingCycle: BillingCycle;
};

export type SubscriptionData = {
  _id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  startDate: string;
  endDate?: string;
  trialEndsAt?: string;
};

export type UpgradeSubscriptionResponse = {
  success: boolean;
  message: string;
  data: SubscriptionData;
};
