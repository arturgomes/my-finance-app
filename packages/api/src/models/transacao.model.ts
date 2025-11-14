import type { MeioPagamento, StatusTransacao, TipoTransacao } from '@my-billings/shared';
import { type Document, model, Schema, type Types } from 'mongoose';
import type {
  CartaoId,
  CategoriaId,
  ContaId,
  ImportacaoId,
  InvestimentoId,
  MetaId,
  RegraCategorizacaoId,
  TransacaoId,
  UsuarioId,
} from './types/branded-ids';

export type { MeioPagamento, StatusTransacao, TipoTransacao };

export interface IAnexo {
  nome: string;
  url: string;
  tipo: string;
}

export interface ITransacaoDocument extends Document {
  _id: TransacaoId;
  descricao: string;
  valor: number;
  data: Date;
  dataEfetivacao?: Date;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: CategoriaId;
  contaId?: ContaId;
  cartaoId?: CartaoId;
  contaDestinoId?: ContaId;
  metaId?: MetaId;
  reservaMeta: boolean;
  investimentoId?: InvestimentoId;
  usuarioId: UsuarioId;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  parcelaAtual?: number;
  tags: string[];
  anexos: IAnexo[];
  status: StatusTransacao;
  observacoes?: string;
  importacaoId?: ImportacaoId;
  fonteCategorizacao?: 'manual' | 'custom' | 'default' | 'nenhuma';
  regraCategorizacaoId?: RegraCategorizacaoId;
  createdAt: Date;
  updatedAt: Date;
}

const anexoSchema = new Schema<IAnexo>(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    tipo: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// Helper functions for toJSON transform
type PopulatedConta = {
  _id?: Types.ObjectId;
  id?: string;
  nome: string;
  tipo: string;
  banco?: string;
};

type PopulatedCartao = {
  _id?: Types.ObjectId;
  id?: string;
  nome: string;
  ultimosDigitos: string;
  bandeira: string;
};

function transformPopulatedConta(
  contaId: unknown,
  key: string,
  ret: Record<string, unknown>
): void {
  if (!contaId || typeof contaId !== 'object') {
    return;
  }

  const conta = contaId as PopulatedConta;
  const transformed = {
    id: conta._id?.toString() || conta.id,
    nome: conta.nome,
    tipo: conta.tipo,
    banco: conta.banco,
  };

  ret[key.replace('Id', '')] = transformed;
  ret[key] = transformed.id;
}

function transformPopulatedCartao(
  cartaoId: unknown,
  _key: string,
  ret: Record<string, unknown>
): void {
  if (!cartaoId || typeof cartaoId !== 'object') {
    return;
  }

  const cartao = cartaoId as PopulatedCartao;
  const transformed = {
    id: cartao._id?.toString() || cartao.id,
    nome: cartao.nome,
    ultimosDigitos: cartao.ultimosDigitos,
    bandeira: cartao.bandeira,
  };

  ret.cartao = transformed;
  ret.cartaoId = transformed.id;
}

function convertObjectIdToString(value: unknown, key: string, ret: Record<string, unknown>): void {
  if (!value || typeof value !== 'object' || !('_id' in value)) {
    return;
  }
  ret[key] = (value as { _id: Types.ObjectId })._id.toString();
}

const transacaoSchema = new Schema<ITransacaoDocument>(
  {
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [200, 'Descrição deve ter no máximo 200 caracteres'],
    },
    valor: {
      type: Number,
      required: [true, 'Valor é obrigatório'],
      min: [0.01, 'Valor deve ser maior que zero'],
    },
    data: {
      type: Date,
      required: [true, 'Data é obrigatória'],
    },
    dataEfetivacao: {
      type: Date,
    },
    tipo: {
      type: String,
      required: [true, 'Tipo é obrigatório'],
      enum: {
        values: ['receita', 'despesa', 'transferencia'],
        message: 'Tipo inválido: {VALUE}',
      },
    },
    meioPagamento: {
      type: String,
      required: [true, 'Meio de pagamento é obrigatório'],
      enum: {
        values: ['dinheiro', 'pix', 'cartao', 'debito_conta', 'ted_doc', 'boleto', 'saque'],
        message: 'Meio de pagamento inválido: {VALUE}',
      },
      index: true,
    },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Categoria',
      required: [true, 'Categoria é obrigatória'],
      index: true,
    },
    contaId: {
      type: Schema.Types.ObjectId,
      ref: 'Conta',
      index: true,
    },
    cartaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Cartao',
      index: true,
    },
    contaDestinoId: {
      type: Schema.Types.ObjectId,
      ref: 'Conta',
      index: true,
    },
    metaId: {
      type: Schema.Types.ObjectId,
      ref: 'Meta',
      index: true,
    },
    reservaMeta: {
      type: Boolean,
      default: false,
    },
    investimentoId: {
      type: Schema.Types.ObjectId,
      ref: 'Investimento',
      index: true,
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    recorrente: {
      type: Boolean,
      default: false,
    },
    parcelada: {
      type: Boolean,
      default: false,
    },
    numeroParcelas: {
      type: Number,
      min: [2, 'Número de parcelas deve ser no mínimo 2'],
      max: [120, 'Número de parcelas deve ser no máximo 120'],
    },
    parcelaAtual: {
      type: Number,
      min: [1, 'Parcela atual deve ser no mínimo 1'],
    },
    tags: {
      type: [String],
      default: [],
    },
    anexos: {
      type: [anexoSchema],
      default: [],
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['pendente', 'efetivada', 'cancelada'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'pendente',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
    importacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Importacao',
      index: true,
    },
    fonteCategorizacao: {
      type: String,
      enum: {
        values: ['manual', 'custom', 'default', 'nenhuma'],
        message: 'Fonte de categorização inválida: {VALUE}',
      },
    },
    regraCategorizacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'RegraCategorizacao',
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'transacoes',
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = (ret._id as Types.ObjectId).toString();
        delete ret._id;
        delete ret.__v;

        // Transform populated fields
        transformPopulatedConta(ret.contaId, 'contaId', ret);
        transformPopulatedCartao(ret.cartaoId, 'cartaoId', ret);
        transformPopulatedConta(ret.contaDestinoId, 'contaDestinoId', ret);

        // Convert remaining ObjectIds to strings
        convertObjectIdToString(ret.contaId, 'contaId', ret);
        convertObjectIdToString(ret.cartaoId, 'cartaoId', ret);
        convertObjectIdToString(ret.contaDestinoId, 'contaDestinoId', ret);
        convertObjectIdToString(ret.categoriaId, 'categoriaId', ret);
        convertObjectIdToString(ret.usuarioId, 'usuarioId', ret);

        return ret;
      },
    },
  }
);

// Compound indexes for common queries
transacaoSchema.index({ usuarioId: 1, data: -1 });
transacaoSchema.index({ usuarioId: 1, status: 1 });
transacaoSchema.index({ usuarioId: 1, cartaoId: 1 });
transacaoSchema.index({ usuarioId: 1, tipo: 1, data: -1 });
transacaoSchema.index({ usuarioId: 1, meioPagamento: 1, data: -1 });
transacaoSchema.index({ contaId: 1, data: -1 });
transacaoSchema.index({ cartaoId: 1, data: -1 });
transacaoSchema.index({ cartaoId: 1, data: 1, status: 1 });
transacaoSchema.index({ categoriaId: 1, data: -1 });
transacaoSchema.index({ contaDestinoId: 1, data: -1 });
transacaoSchema.index({ metaId: 1, reservaMeta: 1 });
transacaoSchema.index({ metaId: 1, status: 1, reservaMeta: 1 });

export const TransacaoModel = model<ITransacaoDocument>('Transacao', transacaoSchema);
