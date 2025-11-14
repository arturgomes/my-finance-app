import { type Document, model, Schema } from 'mongoose';
import type { CategoriaId, OrcamentoId, UsuarioId } from './types/branded-ids';

export interface IOrcamentoDocument extends Document {
  _id: OrcamentoId;
  categoriaId: CategoriaId;
  usuarioId: UsuarioId;
  limite: number;
  mes: number;
  ano: number;
  createdAt: Date;
  updatedAt: Date;
}

const orcamentoSchema = new Schema<IOrcamentoDocument>(
  {
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Categoria',
      required: [true, 'Categoria é obrigatória'],
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
    },
    limite: {
      type: Number,
      required: [true, 'Limite é obrigatório'],
      min: [0, 'Limite não pode ser negativo'],
    },
    mes: {
      type: Number,
      required: [true, 'Mês é obrigatório'],
      min: [1, 'Mês deve estar entre 1 e 12'],
      max: [12, 'Mês deve estar entre 1 e 12'],
    },
    ano: {
      type: Number,
      required: [true, 'Ano é obrigatório'],
      min: [2000, 'Ano deve ser maior ou igual a 2000'],
      max: [2100, 'Ano deve ser menor ou igual a 2100'],
    },
  },
  {
    timestamps: true,
    collection: 'orcamentos',
  }
);

orcamentoSchema.index({ usuarioId: 1, categoriaId: 1, mes: 1, ano: 1 }, { unique: true });
orcamentoSchema.index({ usuarioId: 1, mes: 1, ano: 1 });

export const OrcamentoModel = model<IOrcamentoDocument>('Orcamento', orcamentoSchema);
