import type { StatusMeta, TipoMeta } from '@my-billings/shared/types/meta.types';
import { type Document, model, Schema } from 'mongoose';
import type { CategoriaId, MetaId, UsuarioId } from './types/branded-ids';

// Re-export types from shared for backwards compatibility
export type { StatusMeta, TipoMeta };

export interface IMetaDocument extends Document {
  _id: MetaId;
  descricao: string;
  valorAlvo: number;

  // @deprecated - Será removido após migração completa (calculado dinamicamente)
  valorAtual?: number;

  dataInicio: Date;
  dataAlvo: Date;
  dataConclusao?: Date;
  usuarioId: UsuarioId;

  // @deprecated - Será removido após migração completa (substituído por tipoMeta)
  categoriaId?: CategoriaId;

  tipoMeta: TipoMeta;
  status: StatusMeta;
  observacoes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const metaSchema = new Schema<IMetaDocument>(
  {
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [200, 'Descrição deve ter no máximo 200 caracteres'],
    },
    valorAlvo: {
      type: Number,
      required: [true, 'Valor alvo é obrigatório'],
      min: [0.01, 'Valor alvo deve ser maior que zero'],
    },
    // @deprecated - Será removido após migração completa
    valorAtual: {
      type: Number,
      required: false,
      default: 0,
      min: [0, 'Valor atual não pode ser negativo'],
    },
    dataInicio: {
      type: Date,
      required: [true, 'Data de início é obrigatória'],
    },
    dataAlvo: {
      type: Date,
      required: [true, 'Data alvo é obrigatória'],
    },
    dataConclusao: {
      type: Date,
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    // @deprecated - Será removido após migração completa
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Categoria',
      index: true,
    },
    tipoMeta: {
      type: String,
      required: [true, 'Tipo de meta é obrigatório'],
      enum: {
        values: ['economizar', 'investir', 'reserva_emergencia', 'aposentadoria', 'outro'],
        message: 'Tipo de meta inválido: {VALUE}',
      },
      default: 'economizar',
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['em_andamento', 'concluida', 'cancelada'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'em_andamento',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  {
    timestamps: true,
    collection: 'metas',
  }
);

metaSchema.index({ usuarioId: 1, status: 1 });
metaSchema.index({ usuarioId: 1, dataAlvo: 1 });
metaSchema.index({ usuarioId: 1, tipoMeta: 1 });

export const MetaModel = model<IMetaDocument>('Meta', metaSchema);
