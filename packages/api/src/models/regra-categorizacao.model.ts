import type { TipoCorrespondencia } from '@my-billings/shared';
import { type Document, model, Schema } from 'mongoose';
import type { CategoriaId, RegraCategorizacaoId, UsuarioId } from './types/branded-ids';

export type { TipoCorrespondencia };

export interface IRegraCategorizacaoDocument extends Document {
  _id: RegraCategorizacaoId;
  usuarioId: UsuarioId;
  padrao: string;
  categoriaId: CategoriaId;
  prioridade: number;
  ativo: boolean;
  tipoCorrespondencia: TipoCorrespondencia;
  observacoes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const regraCategorizacaoSchema = new Schema<IRegraCategorizacaoDocument>(
  {
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    padrao: {
      type: String,
      required: [true, 'Padrão é obrigatório'],
      trim: true,
      minlength: [2, 'Padrão deve ter pelo menos 2 caracteres'],
      maxlength: [100, 'Padrão deve ter no máximo 100 caracteres'],
    },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Categoria',
      required: [true, 'Categoria é obrigatória'],
      index: true,
    },
    prioridade: {
      type: Number,
      default: 0,
    },
    ativo: {
      type: Boolean,
      default: true,
      index: true,
    },
    tipoCorrespondencia: {
      type: String,
      required: [true, 'Tipo de correspondência é obrigatório'],
      enum: {
        values: ['contém', 'exato', 'regex'],
        message: 'Tipo de correspondência inválido: {VALUE}',
      },
      default: 'contém',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  {
    timestamps: true,
    collection: 'regras_categorizacao',
  }
);

regraCategorizacaoSchema.index({ usuarioId: 1, ativo: 1 });
regraCategorizacaoSchema.index({ usuarioId: 1, padrao: 1 }, { unique: true });

export const RegraCategorizacaoModel = model<IRegraCategorizacaoDocument>(
  'RegraCategorizacao',
  regraCategorizacaoSchema
);
