import { type Document, model, Schema } from 'mongoose';
import type { PlanKey } from './plan.model';
import type { SubscriptionId, UsuarioId } from './types/branded-ids';

export interface IUsuarioDocument extends Document {
  _id: UsuarioId;
  nome: string;
  email: string;
  senha: string;
  pinHash: string;
  pinSalt: string;
  biometriaHabilitada: boolean;
  tentativasLoginFalhadas: number;
  bloqueadoAte: Date | null;
  ultimoLogin?: Date;
  subscriptionId?: SubscriptionId;
  currentPlan: PlanKey;
  createdAt: Date;
  updatedAt: Date;
}

const usuarioSchema = new Schema<IUsuarioDocument>(
  {
    nome: {
      type: String,
      required: [true, 'Nome é obrigatório'],
      trim: true,
      minlength: [2, 'Nome deve ter pelo menos 2 caracteres'],
      maxlength: [100, 'Nome deve ter no máximo 100 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'Email é obrigatório'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido'],
    },
    senha: {
      type: String,
      required: [true, 'Senha é obrigatória'],
      select: false,
      minlength: [6, 'Senha deve ter pelo menos 6 caracteres'],
    },
    pinHash: {
      type: String,
      required: [true, 'PIN hash é obrigatório'],
      select: false,
    },
    pinSalt: {
      type: String,
      required: [true, 'PIN salt é obrigatório'],
      select: false,
    },
    biometriaHabilitada: {
      type: Boolean,
      default: false,
    },
    tentativasLoginFalhadas: {
      type: Number,
      default: 0,
      min: 0,
    },
    bloqueadoAte: {
      type: Date,
      default: null,
    },
    ultimoLogin: {
      type: Date,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    currentPlan: {
      type: String,
      enum: ['free', 'pro', 'business', 'enterprise'],
      default: 'free',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'usuarios',
  }
);

// Compound indexes for common queries
usuarioSchema.index({ email: 1 }, { unique: true });

export const UsuarioModel = model<IUsuarioDocument>('Usuario', usuarioSchema);
