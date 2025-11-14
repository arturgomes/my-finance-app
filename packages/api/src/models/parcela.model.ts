import { type Document, model, Schema } from 'mongoose';
import type { EmprestimoId, ImportacaoId, ParcelaId, TransacaoId } from './types/branded-ids';

export type StatusParcela = 'pendente' | 'paga' | 'atrasada';

export interface IParcelaDocument extends Document {
  _id: ParcelaId;
  numero: number;
  valor: number;
  valorPrincipal: number;
  valorJuros: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: StatusParcela;
  emprestimoId?: EmprestimoId;
  transacaoId?: TransacaoId;
  importacaoId?: ImportacaoId;
  createdAt: Date;
  updatedAt: Date;
}

const parcelaSchema = new Schema<IParcelaDocument>(
  {
    numero: {
      type: Number,
      required: [true, 'Número da parcela é obrigatório'],
      min: [1, 'Número da parcela deve ser no mínimo 1'],
    },
    valor: {
      type: Number,
      required: [true, 'Valor é obrigatório'],
      min: [0.01, 'Valor deve ser maior que zero'],
    },
    valorPrincipal: {
      type: Number,
      required: false,
      default: 0,
      min: [0, 'Valor principal não pode ser negativo'],
    },
    valorJuros: {
      type: Number,
      required: false,
      default: 0,
      min: [0, 'Valor de juros não pode ser negativo'],
    },
    dataVencimento: {
      type: Date,
      required: [true, 'Data de vencimento é obrigatória'],
    },
    dataPagamento: {
      type: Date,
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['pendente', 'paga', 'atrasada'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'pendente',
    },
    emprestimoId: {
      type: Schema.Types.ObjectId,
      ref: 'Emprestimo',
      index: true,
    },
    transacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Transacao',
      index: true,
    },
    importacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Importacao',
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'parcelas',
  }
);

parcelaSchema.index({ emprestimoId: 1, numero: 1 });
parcelaSchema.index({ transacaoId: 1, numero: 1 });
parcelaSchema.index({ status: 1, dataVencimento: 1 });

export const ParcelaModel = model<IParcelaDocument>('Parcela', parcelaSchema);
