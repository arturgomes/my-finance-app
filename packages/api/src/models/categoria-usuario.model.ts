import { type Document, model, Schema } from 'mongoose';
import type { CategoriaId, CategoriaTemplateId, UsuarioId } from './types/branded-ids';

export interface ICategoriaUsuarioDocument extends Document {
  _id: CategoriaId;
  usuarioId: UsuarioId;
  templateId?: CategoriaTemplateId;
  nomeOverride?: string;
  descricaoOverride?: string;
  isDefault: boolean;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categoriaUsuarioSchema = new Schema<ICategoriaUsuarioDocument>(
  {
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'UsuarioId é obrigatório'],
      index: true,
    },
    templateId: {
      type: Schema.Types.ObjectId,
      ref: 'CategoriaTemplate',
      index: true,
    },
    nomeOverride: {
      type: String,
      trim: true,
      minlength: [2, 'Nome deve ter pelo menos 2 caracteres'],
      maxlength: [100, 'Nome deve ter no máximo 100 caracteres'],
    },
    descricaoOverride: {
      type: String,
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [500, 'Descrição deve ter no máximo 500 caracteres'],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'categorias_usuario',
  }
);

categoriaUsuarioSchema.index({ usuarioId: 1, ativo: 1 });
categoriaUsuarioSchema.index({ usuarioId: 1, isDefault: 1 });
categoriaUsuarioSchema.index({ templateId: 1 });

export const CategoriaUsuarioModel = model<ICategoriaUsuarioDocument>(
  'CategoriaUsuario',
  categoriaUsuarioSchema
);
