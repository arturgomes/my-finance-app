import { type Document, model, Schema } from 'mongoose';
import type { PlanId } from './types/branded-ids';

export type PlanKey = 'free' | 'pro' | 'business' | 'enterprise';

type PlanPrice = {
  monthly: number;
  yearly: number;
  currency: 'BRL';
};

type PlanLimits = {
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

export interface IPlanDocument extends Document {
  _id: PlanId;
  key: PlanKey;
  name: string;
  description: string;
  price: PlanPrice;
  limits: PlanLimits;
  features: string[];
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const planSchema = new Schema<IPlanDocument>(
  {
    key: {
      type: String,
      required: [true, 'Plan key é obrigatório'],
      unique: true,
      enum: ['free', 'pro', 'business', 'enterprise'],
    },
    name: {
      type: String,
      required: [true, 'Nome do plano é obrigatório'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Descrição do plano é obrigatória'],
      trim: true,
    },
    price: {
      monthly: {
        type: Number,
        required: true,
        min: 0,
      },
      yearly: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        required: true,
        enum: ['BRL'],
        default: 'BRL',
      },
    },
    limits: {
      maxTransactions: {
        type: Number,
        required: true,
        min: -1,
      },
      maxAccounts: {
        type: Number,
        required: true,
        min: -1,
      },
      maxCreditCards: {
        type: Number,
        required: true,
        min: -1,
      },
      maxLoans: {
        type: Number,
        required: true,
        min: -1,
      },
      maxBoletos: {
        type: Number,
        required: true,
        min: -1,
      },
      maxInvestments: {
        type: Number,
        required: true,
        min: -1,
      },
      maxCategories: {
        type: Number,
        required: true,
        min: -1,
      },
      maxBudgets: {
        type: Number,
        required: true,
        min: -1,
      },
      maxGoals: {
        type: Number,
        required: true,
        min: -1,
      },
      dataRetentionMonths: {
        type: Number,
        required: true,
        min: -1,
      },
    },
    features: {
      type: [String],
      required: true,
      default: [],
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    displayOrder: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
    collection: 'plans',
  }
);

planSchema.index({ key: 1 });
planSchema.index({ isActive: 1, displayOrder: 1 });

export const PlanModel = model<IPlanDocument>('Plan', planSchema);
