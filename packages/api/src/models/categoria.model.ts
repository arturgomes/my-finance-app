import { type Document, model, Schema } from 'mongoose';
import type { CategoriaId, UsuarioId } from './types/branded-ids';

export interface ICategoriaDocument extends Document {
  _id: CategoriaId;
  nome: string;
  descricao: string;
  usuarioId?: UsuarioId;
  padrao: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categoriaSchema = new Schema<ICategoriaDocument>(
  {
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
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      index: true,
    },
    padrao: {
      type: Boolean,
      default: false,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'categorias',
  }
);

categoriaSchema.index({ usuarioId: 1 });
categoriaSchema.index({ padrao: 1 });
categoriaSchema.index({ usuarioId: 1, isDefault: 1 });

export const CategoriaModel = model<ICategoriaDocument>('Categoria', categoriaSchema);
