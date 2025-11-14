import type { PlanKey } from '@my-billings/shared';
import type { ReactNode } from 'react';
import { useNavigation } from '../../core/navigation/NavigationContext';
import { UpgradePrompt } from './UpgradePrompt';

type PlanGuardProps = {
  requiredPlan: PlanKey;
  children: ReactNode;
  fallback?: ReactNode;
};

const PLAN_HIERARCHY: Record<PlanKey, number> = {
  free: 1,
  pro: 2,
  business: 3,
  enterprise: 4,
};

export function PlanGuard({ requiredPlan, children, fallback }: PlanGuardProps) {
  const { plan } = useNavigation();

  if (!plan) {
    return null;
  }

  const userPlanLevel = PLAN_HIERARCHY[plan.key as PlanKey] || 0;
  const requiredPlanLevel = PLAN_HIERARCHY[requiredPlan];

  if (userPlanLevel >= requiredPlanLevel) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return <UpgradePrompt requiredPlan={requiredPlan} />;
}
