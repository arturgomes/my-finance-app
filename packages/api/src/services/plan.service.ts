import type { PlanKey } from '../models/plan.model';
import { PlanModel } from '../models/plan.model';
import type { PlanId } from '../models/types/branded-ids';

export async function getAllPlans() {
  return await PlanModel.find({ isActive: true }).sort({ displayOrder: 1 });
}

export async function getPlanByKey(key: PlanKey) {
  return await PlanModel.findOne({ key, isActive: true });
}

export async function getPlanById(id: PlanId) {
  return await PlanModel.findById(id);
}

export async function getAllPlansAdmin() {
  return await PlanModel.find().sort({ displayOrder: 1 });
}

export type CreatePlanDTO = {
  key: PlanKey;
  name: string;
  description: string;
  price: {
    monthly: number;
    yearly: number;
    currency: 'BRL';
  };
  limits: {
    maxTransactions: number;
    maxAccounts: number;
    maxCreditCards: number;
    maxLoans: number;
    maxBoletos: number;
    maxCategories: number;
    maxBudgets: number;
    maxGoals: number;
    dataRetentionMonths: number;
  };
  features: string[];
  isActive?: boolean;
  displayOrder: number;
};

export async function createPlan(data: CreatePlanDTO) {
  return await PlanModel.create(data);
}

export type UpdatePlanDTO = Partial<CreatePlanDTO>;

export async function updatePlan(key: PlanKey, data: UpdatePlanDTO) {
  return await PlanModel.findOneAndUpdate({ key }, data, {
    new: true,
    runValidators: true,
  });
}
