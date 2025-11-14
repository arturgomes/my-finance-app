import { type Document, model, Schema } from 'mongoose';
import type { ContaId, EmprestimoId, UsuarioId } from './types/branded-ids';

export type StatusEmprestimo = 'ativo' | 'quitado' | 'atrasado';

export interface IEmprestimoDocument extends Document {
  _id: EmprestimoId;
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: Date;
  dataFim: Date;
  numeroParcelas: number;
  valorParcela: number;
  usuarioId: UsuarioId;
  contaOrigemId?: ContaId;
  status: StatusEmprestimo;
  observacoes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const emprestimoSchema = new Schema<IEmprestimoDocument>(
  {
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [200, 'Descrição deve ter no máximo 200 caracteres'],
    },
    valorTotal: {
      type: Number,
      required: [true, 'Valor total é obrigatório'],
      min: [0.01, 'Valor total deve ser maior que zero'],
    },
    taxaJuros: {
      type: Number,
      required: [true, 'Taxa de juros é obrigatória'],
      min: [0, 'Taxa de juros não pode ser negativa'],
      max: [100, 'Taxa de juros não pode ser maior que 100%'],
    },
    dataInicio: {
      type: Date,
      required: [true, 'Data de início é obrigatória'],
    },
    dataFim: {
      type: Date,
      required: [true, 'Data de fim é obrigatória'],
    },
    numeroParcelas: {
      type: Number,
      required: [true, 'Número de parcelas é obrigatório'],
      min: [1, 'Número de parcelas deve ser no mínimo 1'],
      max: [360, 'Número de parcelas deve ser no máximo 360'],
    },
    valorParcela: {
      type: Number,
      required: [true, 'Valor da parcela é obrigatório'],
      min: [0.01, 'Valor da parcela deve ser maior que zero'],
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    contaOrigemId: {
      type: Schema.Types.ObjectId,
      ref: 'Conta',
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['ativo', 'quitado', 'atrasado'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'ativo',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  {
    timestamps: true,
    collection: 'emprestimos',
  }
);

emprestimoSchema.index({ usuarioId: 1, status: 1 });
emprestimoSchema.index({ usuarioId: 1, dataFim: 1 });

export const EmprestimoModel = model<IEmprestimoDocument>('Emprestimo', emprestimoSchema);
