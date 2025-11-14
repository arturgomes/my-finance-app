import type { BandeiraCartao, TipoCartao } from '@my-billings/shared';
import { type Document, model, Schema } from 'mongoose';
import type { CartaoId, ImportacaoId, UsuarioId } from './types/branded-ids';

export type { BandeiraCartao, TipoCartao };

export interface ICartaoDocument extends Document {
  _id: CartaoId;
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  usuarioId: UsuarioId;
  ativo: boolean;
  criadoAutomaticamente?: boolean;
  importacaoId?: ImportacaoId;
  createdAt: Date;
  updatedAt: Date;
}

const cartaoSchema = new Schema<ICartaoDocument>(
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
        values: ['credito', 'debito', 'credito_debito'],
        message: 'Tipo inválido: {VALUE}',
      },
    },
    bandeira: {
      type: String,
      required: [true, 'Bandeira é obrigatória'],
      enum: {
        values: ['visa', 'mastercard', 'elo', 'amex', 'hipercard', 'outro'],
        message: 'Bandeira inválida: {VALUE}',
      },
    },
    ultimosDigitos: {
      type: String,
      required: [true, 'Últimos dígitos são obrigatórios'],
      trim: true,
      match: [/^\d{4}$/, 'Últimos dígitos devem ter exatamente 4 números'],
    },
    diaVencimento: {
      type: Number,
      min: [1, 'Dia de vencimento deve ser entre 1 e 31'],
      max: [31, 'Dia de vencimento deve ser entre 1 e 31'],
    },
    diaFechamento: {
      type: Number,
      min: [1, 'Dia de fechamento deve ser entre 1 e 31'],
      max: [31, 'Dia de fechamento deve ser entre 1 e 31'],
    },
    limite: {
      type: Number,
      min: [0, 'Limite deve ser maior ou igual a zero'],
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
    collection: 'cartoes',
  }
);

cartaoSchema.index({ usuarioId: 1, ativo: 1 });

cartaoSchema.pre('save', function (next) {
  if (
    this.diaFechamento !== undefined &&
    this.diaVencimento !== undefined &&
    this.diaFechamento === this.diaVencimento
  ) {
    next(new Error('Dia de fechamento não pode ser igual ao dia de vencimento'));
  } else {
    next();
  }
});

export const CartaoModel = model<ICartaoDocument>('Cartao', cartaoSchema);
