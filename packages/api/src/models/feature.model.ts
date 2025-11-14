import { type Document, model, Schema } from 'mongoose';
import type { PlanKey } from './plan.model';
import type { FeatureId } from './types/branded-ids';

export type FeatureCategory = 'core' | 'premium' | 'advanced';

type FeatureNavigation = {
  path: string;
  icon: string;
  label: string;
  parent?: string;
  order: number;
  showInSidebar: boolean;
};

export interface IFeatureDocument extends Document {
  _id: FeatureId;
  key: string;
  name: string;
  description: string;
  category: FeatureCategory;
  navigation: FeatureNavigation;
  isActive: boolean;
  requiredPlan: PlanKey;
  createdAt: Date;
  updatedAt: Date;
}

const featureSchema = new Schema<IFeatureDocument>(
  {
    key: {
      type: String,
      required: [true, 'Feature key é obrigatório'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Nome da feature é obrigatório'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Descrição da feature é obrigatória'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Categoria é obrigatória'],
      enum: ['core', 'premium', 'advanced'],
    },
    navigation: {
      path: {
        type: String,
        required: true,
      },
      icon: {
        type: String,
        required: true,
      },
      label: {
        type: String,
        required: true,
      },
      parent: {
        type: String,
      },
      order: {
        type: Number,
        required: true,
        min: 1,
      },
      showInSidebar: {
        type: Boolean,
        required: true,
        default: true,
      },
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    requiredPlan: {
      type: String,
      required: [true, 'Required plan é obrigatório'],
      enum: ['free', 'pro', 'business', 'enterprise'],
    },
  },
  {
    timestamps: true,
    collection: 'features',
  }
);

featureSchema.index({ key: 1 });
featureSchema.index({ isActive: 1, 'navigation.order': 1 });
featureSchema.index({ requiredPlan: 1 });

export const FeatureModel = model<IFeatureDocument>('Feature', featureSchema);
