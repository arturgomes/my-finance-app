import { type Document, model, Schema } from 'mongoose';
import type { UsuarioId } from './types/branded-ids';

export interface IErrorLogDocument extends Document {
  message: string;
  stack?: string;
  componentStack?: string;
  userId?: UsuarioId;
  page?: string;
  component?: string;
  environment: 'development' | 'production';
  userAgent?: string;
  url?: string;
  timestamp: Date;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: UsuarioId;
  notes?: string;
}

const errorLogSchema = new Schema<IErrorLogDocument>(
  {
    message: {
      type: String,
      required: [true, 'Error message is required'],
      maxlength: [1000, 'Error message too long'],
    },
    stack: {
      type: String,
      maxlength: [5000, 'Stack trace too long'],
    },
    componentStack: {
      type: String,
      maxlength: [5000, 'Component stack too long'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
    },
    page: {
      type: String,
      maxlength: [200, 'Page path too long'],
    },
    component: {
      type: String,
      maxlength: [200, 'Component name too long'],
    },
    environment: {
      type: String,
      enum: ['development', 'production'],
      required: true,
      default: 'production',
    },
    userAgent: {
      type: String,
      maxlength: [500, 'User agent too long'],
    },
    url: {
      type: String,
      maxlength: [500, 'URL too long'],
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    resolved: {
      type: Boolean,
      default: false,
      index: true,
    },
    resolvedAt: {
      type: Date,
    },
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
    },
    notes: {
      type: String,
      maxlength: [2000, 'Notes too long'],
    },
  },
  {
    timestamps: true,
    collection: 'error_logs',
  }
);

errorLogSchema.index({ timestamp: -1 });
errorLogSchema.index({ userId: 1, timestamp: -1 });
errorLogSchema.index({ resolved: 1, timestamp: -1 });

export const ErrorLogModel = model<IErrorLogDocument>('ErrorLog', errorLogSchema);
