import type { UsuarioId } from '../models/types/branded-ids';
import { getFeaturesByPlan } from './feature.service';
import { getSubscriptionByUserId, getUsageStats } from './subscription.service';

type NavigationItem = {
  key: string;
  path: string;
  label: string;
  icon: string;
  breadcrumbs: Array<{ label: string; path: string }>;
  parent?: string;
};

export async function getNavigationForUser(userId: UsuarioId) {
  const subscription = await getSubscriptionByUserId(userId);

  if (!subscription) {
    const features = await getFeaturesByPlan('free');
    const items = features
      .filter((f) => f.navigation.showInSidebar)
      .map((f) => ({
        key: f.key,
        path: f.navigation.path,
        label: f.navigation.label,
        icon: f.navigation.icon,
        breadcrumbs: [
          { label: 'Dashboard', path: '/dashboard' },
          { label: f.navigation.label, path: f.navigation.path },
        ],
        parent: f.navigation.parent,
      }));

    return {
      items,
      plan: {
        key: 'free',
        name: 'Plano Gratuito',
        limits: {},
        usage: {},
      },
    };
  }

  const plan =
    typeof subscription.planId === 'object' &&
    subscription.planId !== null &&
    'key' in subscription.planId
      ? (subscription.planId as unknown as { key: string; name: string })
      : null;

  if (!plan || typeof plan.key !== 'string' || typeof plan.name !== 'string') {
    throw new Error('Plano não encontrado');
  }

  const planKey = plan.key as 'free' | 'pro' | 'business' | 'enterprise';
  const features = await getFeaturesByPlan(planKey);
  const usageStats = await getUsageStats(userId);

  const items: NavigationItem[] = features
    .filter((f) => f.navigation.showInSidebar)
    .map((f) => {
      const breadcrumbs = [{ label: 'Dashboard', path: '/dashboard' }];

      if (f.navigation.parent) {
        const parentFeature = features.find((pf) => pf.key === f.navigation.parent);
        if (parentFeature) {
          breadcrumbs.push({
            label: parentFeature.navigation.label,
            path: parentFeature.navigation.path,
          });
        }
      }

      breadcrumbs.push({
        label: f.navigation.label,
        path: f.navigation.path,
      });

      return {
        key: f.key,
        path: f.navigation.path,
        label: f.navigation.label,
        icon: f.navigation.icon,
        breadcrumbs,
        parent: f.navigation.parent,
      };
    });

  return {
    items,
    plan: {
      key: plan.key as string,
      name: plan.name as string,
      limits: usageStats?.limits || {},
      usage: usageStats?.usage || {},
    },
  };
}
