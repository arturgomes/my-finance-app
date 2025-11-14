import type { BillingCycle, SubscriptionStatus } from '@my-billings/shared';
import { type Document, model, Schema } from 'mongoose';
import type { PlanId, SubscriptionId, UsuarioId } from './types/branded-ids';

type SubscriptionUsage = {
  transactions: number;
  accounts: number;
  creditCards: number;
  loans: number;
  boletos: number;
  investments: number;
  categories: number;
  budgets: number;
  goals: number;
};

type SubscriptionPayment = {
  lastPaymentDate?: Date;
  nextBillingDate?: Date;
  paymentMethod?: string;
  stripeSubscriptionId?: string;
};

export interface ISubscriptionDocument extends Document {
  _id: SubscriptionId;
  userId: UsuarioId;
  planId: PlanId;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  startDate: Date;
  endDate?: Date;
  trialEndsAt?: Date;
  usage: SubscriptionUsage;
  usageResetAt: Date;
  payment: SubscriptionPayment;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscriptionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: [true, 'User ID é obrigatório'],
      ref: 'Usuario',
      index: true,
    },
    planId: {
      type: Schema.Types.ObjectId,
      required: [true, 'Plan ID é obrigatório'],
      ref: 'Plan',
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: ['active', 'trial', 'expired', 'canceled', 'suspended'],
      default: 'active',
    },
    billingCycle: {
      type: String,
      required: [true, 'Billing cycle é obrigatório'],
      enum: ['monthly', 'yearly'],
      default: 'monthly',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date é obrigatório'],
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
    trialEndsAt: {
      type: Date,
    },
    usage: {
      transactions: { type: Number, default: 0, min: 0 },
      accounts: { type: Number, default: 0, min: 0 },
      creditCards: { type: Number, default: 0, min: 0 },
      loans: { type: Number, default: 0, min: 0 },
      boletos: { type: Number, default: 0, min: 0 },
      investments: { type: Number, default: 0, min: 0 },
      categories: { type: Number, default: 0, min: 0 },
      budgets: { type: Number, default: 0, min: 0 },
      goals: { type: Number, default: 0, min: 0 },
    },
    usageResetAt: {
      type: Date,
      required: [true, 'Usage reset date é obrigatório'],
      default: Date.now,
    },
    payment: {
      lastPaymentDate: Date,
      nextBillingDate: Date,
      paymentMethod: String,
      stripeSubscriptionId: String,
    },
  },
  {
    timestamps: true,
    collection: 'subscriptions',
  }
);

subscriptionSchema.index({ userId: 1, status: 1 });
subscriptionSchema.index({ planId: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ usageResetAt: 1 });

export const SubscriptionModel = model<ISubscriptionDocument>('Subscription', subscriptionSchema);
