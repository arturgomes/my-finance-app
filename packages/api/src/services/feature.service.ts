import type { FeatureCategory } from '../models/feature.model';
import { FeatureModel } from '../models/feature.model';
import type { PlanKey } from '../models/plan.model';
import type { FeatureId } from '../models/types/branded-ids';

const PLAN_HIERARCHY: Record<PlanKey, number> = {
  free: 1,
  pro: 2,
  business: 3,
  enterprise: 4,
};

export async function getFeaturesByPlan(planKey: PlanKey) {
  const userPlanLevel = PLAN_HIERARCHY[planKey];

  return await FeatureModel.find({
    isActive: true,
    $expr: {
      $lte: [
        {
          $switch: {
            branches: [
              { case: { $eq: ['$requiredPlan', 'free'] }, then: 1 },
              { case: { $eq: ['$requiredPlan', 'pro'] }, then: 2 },
              { case: { $eq: ['$requiredPlan', 'business'] }, then: 3 },
              { case: { $eq: ['$requiredPlan', 'enterprise'] }, then: 4 },
            ],
            default: 1,
          },
        },
        userPlanLevel,
      ],
    },
  }).sort({ 'navigation.order': 1 });
}

export async function getAllFeaturesAdmin() {
  return await FeatureModel.find().sort({ 'navigation.order': 1 });
}

export async function getFeatureByKey(key: string) {
  return await FeatureModel.findOne({ key, isActive: true });
}

export async function getFeatureById(id: FeatureId) {
  return await FeatureModel.findById(id);
}

export type CreateFeatureDTO = {
  key: string;
  name: string;
  description: string;
  category: FeatureCategory;
  navigation: {
    path: string;
    icon: string;
    label: string;
    parent?: string;
    order: number;
    showInSidebar: boolean;
  };
  isActive?: boolean;
  requiredPlan: PlanKey;
};

export async function createFeature(data: CreateFeatureDTO) {
  return await FeatureModel.create(data);
}

export type UpdateFeatureDTO = Partial<CreateFeatureDTO>;

export async function updateFeature(key: string, data: UpdateFeatureDTO) {
  return await FeatureModel.findOneAndUpdate({ key }, data, {
    new: true,
    runValidators: true,
  });
}
