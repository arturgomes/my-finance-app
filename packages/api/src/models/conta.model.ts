import type { TipoConta } from '@my-billings/shared';
import { type Document, model, Schema } from 'mongoose';
import type { ContaId, ImportacaoId, UsuarioId } from './types/branded-ids';

export type { TipoConta };

export interface IContaDocument extends Document {
  _id: ContaId;
  nome: string;
  tipo: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  cor: string;
  saldoInicial: number;
  saldoAtual: number;
  usuarioId: UsuarioId;
  ativo: boolean;
  criadoAutomaticamente?: boolean;
  importacaoId?: ImportacaoId;
  createdAt: Date;
  updatedAt: Date;
}

const contaSchema = new Schema<IContaDocument>(
  {
    nome: {
      type: String,
      required: [true, 'Nome é obrigatório'],
      trim: true,
      minlength: [2, 'Nome deve ter pelo menos 2 caracteres'],
      maxlength: [100, 'Nome deve ter no máximo 100 caracteres'],
    },
    tipo: {
      type: String,
      required: [true, 'Tipo é obrigatório'],
      enum: {
        values: ['corrente', 'poupanca', 'investimento', 'dinheiro', 'outro'],
        message: 'Tipo inválido: {VALUE}',
      },
    },
    banco: {
      type: String,
      trim: true,
      maxlength: [100, 'Banco deve ter no máximo 100 caracteres'],
    },
    agencia: {
      type: String,
      trim: true,
      maxlength: [20, 'Agência deve ter no máximo 20 caracteres'],
    },
    numeroConta: {
      type: String,
      trim: true,
      maxlength: [30, 'Número da conta deve ter no máximo 30 caracteres'],
    },
    cor: {
      type: String,
      required: [true, 'Cor é obrigatória'],
      trim: true,
      match: [/^#[0-9A-Fa-f]{6}$/, 'Cor deve estar no formato hexadecimal (#RRGGBB)'],
      default: '#6366F1',
    },
    saldoInicial: {
      type: Number,
      required: [true, 'Saldo inicial é obrigatório'],
      default: 0,
    },
    saldoAtual: {
      type: Number,
      required: [true, 'Saldo atual é obrigatório'],
      default: 0,
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    ativo: {
      type: Boolean,
      default: true,
    },
    criadoAutomaticamente: {
      type: Boolean,
      default: false,
    },
    importacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Importacao',
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'contas',
  }
);

contaSchema.index({ usuarioId: 1, ativo: 1 });

export const ContaModel = model<IContaDocument>('Conta', contaSchema);
