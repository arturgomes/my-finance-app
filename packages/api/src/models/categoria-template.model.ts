import { type Document, model, Schema } from 'mongoose';
import type { CategoriaTemplateId } from './types/branded-ids';

export interface ICategoriaTemplateDocument extends Document {
  _id: CategoriaTemplateId;
  slug: string;
  nome: string;
  descricao: string;
  versao: number;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categoriaTemplateSchema = new Schema<ICategoriaTemplateDocument>(
  {
    slug: {
      type: String,
      required: [true, 'Slug é obrigatório'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [2, 'Slug deve ter pelo menos 2 caracteres'],
      maxlength: [50, 'Slug deve ter no máximo 50 caracteres'],
    },
    nome: {
      type: String,
      required: [true, 'Nome é obrigatório'],
      trim: true,
      minlength: [2, 'Nome deve ter pelo menos 2 caracteres'],
      maxlength: [100, 'Nome deve ter no máximo 100 caracteres'],
    },
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [500, 'Descrição deve ter no máximo 500 caracteres'],
    },
    versao: {
      type: Number,
      required: true,
      default: 1,
      min: [1, 'Versão deve ser maior que 0'],
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'categorias_template',
  }
);

categoriaTemplateSchema.index({ slug: 1 }, { unique: true });
categoriaTemplateSchema.index({ ativo: 1 });

export const CategoriaTemplateModel = model<ICategoriaTemplateDocument>(
  'CategoriaTemplate',
  categoriaTemplateSchema
);
