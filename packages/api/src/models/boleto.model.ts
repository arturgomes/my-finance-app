import type { StatusBoleto, TipoBoleto } from '@my-billings/shared';
import { type Document, model, Schema } from 'mongoose';
import type { IAnexo } from './transacao.model';
import type {
  BoletoId,
  CategoriaId,
  ContaId,
  ImportacaoId,
  TransacaoId,
  UsuarioId,
} from './types/branded-ids';

export interface IBoletoDocument extends Document {
  _id: BoletoId;
  descricao: string;
  tipo: TipoBoleto;
  codigoBarras?: string;
  valor: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  dataEmissao: Date;
  status: StatusBoleto;
  usuarioId: UsuarioId;
  contaId?: ContaId;
  categoriaId: CategoriaId;
  transacaoId?: TransacaoId;
  recorrente: boolean;
  diaVencimentoRecorrente?: number;
  fornecedor?: string;
  numeroCliente?: string;
  mesReferencia?: string;
  anexos: IAnexo[];
  observacoes?: string;
  importacaoId?: ImportacaoId;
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

const boletoSchema = new Schema<IBoletoDocument>(
  {
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [200, 'Descrição deve ter no máximo 200 caracteres'],
    },
    tipo: {
      type: String,
      required: [true, 'Tipo é obrigatório'],
      enum: {
        values: [
          'agua',
          'luz',
          'gas',
          'internet',
          'telefone',
          'condominio',
          'iptu',
          'aluguel',
          'outros',
        ],
        message: 'Tipo inválido: {VALUE}',
      },
      index: true,
    },
    codigoBarras: {
      type: String,
      trim: true,
      maxlength: [60, 'Código de barras deve ter no máximo 60 caracteres'],
    },
    valor: {
      type: Number,
      required: [true, 'Valor é obrigatório'],
      min: [0.01, 'Valor deve ser maior que zero'],
    },
    dataVencimento: {
      type: Date,
      required: [true, 'Data de vencimento é obrigatória'],
      index: true,
    },
    dataPagamento: {
      type: Date,
    },
    dataEmissao: {
      type: Date,
      required: [true, 'Data de emissão é obrigatória'],
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['pendente', 'pago', 'vencido', 'cancelado'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'pendente',
      index: true,
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    contaId: {
      type: Schema.Types.ObjectId,
      ref: 'Conta',
      index: true,
    },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: 'Categoria',
      required: [true, 'Categoria é obrigatória'],
      index: true,
    },
    transacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Transacao',
    },
    recorrente: {
      type: Boolean,
      default: false,
      index: true,
    },
    diaVencimentoRecorrente: {
      type: Number,
      min: [1, 'Dia de vencimento deve ser no mínimo 1'],
      max: [31, 'Dia de vencimento deve ser no máximo 31'],
    },
    fornecedor: {
      type: String,
      trim: true,
      maxlength: [100, 'Fornecedor deve ter no máximo 100 caracteres'],
    },
    numeroCliente: {
      type: String,
      trim: true,
      maxlength: [50, 'Número do cliente deve ter no máximo 50 caracteres'],
    },
    mesReferencia: {
      type: String,
      trim: true,
      maxlength: [7, 'Mês de referência deve ter no máximo 7 caracteres (MM/YYYY)'],
    },
    anexos: {
      type: [anexoSchema],
      default: [],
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
  },
  {
    timestamps: true,
    collection: 'boletos',
  }
);

boletoSchema.index({ usuarioId: 1, status: 1 });
boletoSchema.index({ usuarioId: 1, dataVencimento: 1 });
boletoSchema.index({ usuarioId: 1, tipo: 1, dataVencimento: -1 });
boletoSchema.index({ status: 1, dataVencimento: 1 });

export const BoletoModel = model<IBoletoDocument>('Boleto', boletoSchema);
