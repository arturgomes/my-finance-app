import type { StatusImportacao, TipoImportacao } from '@my-billings/shared';
import { type Document, model, Schema } from 'mongoose';
import type { ImportacaoId, UsuarioId } from './types/branded-ids';

export type { StatusImportacao, TipoImportacao };

export interface IImportError {
  linha?: number;
  campo?: string;
  valor?: string;
  erro: string;
}

export interface IImportSummary {
  cartoesCreated?: number;
  contasCreated?: number;
  transacoesCreated: number;
  parcelasCreated?: number;
  boletosCreated?: number;
  boletosUpdated?: number;
  balanceMismatch?: boolean;
  saldoCalculado?: number;
  saldoEsperado?: number;
  categorizacaoCustom?: number;
  categorizacaoDefault?: number;
  categorizacaoManual?: number;
  categorizacaoNenhuma?: number;
}

export interface IImportacaoDocument extends Document {
  _id: ImportacaoId;
  usuarioId: UsuarioId;
  tipo: TipoImportacao;
  status: StatusImportacao;
  arquivoNome: string;
  arquivoHash: string;
  totalRegistros: number;
  registrosImportados: number;
  registrosDuplicados: number;
  registrosErro: number;
  erros: IImportError[];
  resumo: IImportSummary;
  createdAt: Date;
  updatedAt: Date;
}

const importErrorSchema = new Schema<IImportError>(
  {
    linha: {
      type: Number,
    },
    campo: {
      type: String,
      trim: true,
    },
    valor: {
      type: String,
      trim: true,
    },
    erro: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const importSummarySchema = new Schema<IImportSummary>(
  {
    cartoesCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    contasCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    transacoesCreated: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    parcelasCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    boletosCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    boletosUpdated: {
      type: Number,
      default: 0,
      min: 0,
    },
    balanceMismatch: {
      type: Boolean,
      default: false,
    },
    saldoCalculado: {
      type: Number,
    },
    saldoEsperado: {
      type: Number,
    },
    categorizacaoCustom: {
      type: Number,
      default: 0,
      min: 0,
    },
    categorizacaoDefault: {
      type: Number,
      default: 0,
      min: 0,
    },
    categorizacaoManual: {
      type: Number,
      default: 0,
      min: 0,
    },
    categorizacaoNenhuma: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const importacaoSchema = new Schema<IImportacaoDocument>(
  {
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'Usuário é obrigatório'],
      index: true,
    },
    tipo: {
      type: String,
      required: [true, 'Tipo de importação é obrigatório'],
      enum: {
        values: ['cartao', 'extrato', 'boleto'],
        message: 'Tipo de importação inválido: {VALUE}',
      },
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['processando', 'concluido', 'erro', 'parcial'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'processando',
      index: true,
    },
    arquivoNome: {
      type: String,
      required: [true, 'Nome do arquivo é obrigatório'],
      trim: true,
      maxlength: [255, 'Nome do arquivo deve ter no máximo 255 caracteres'],
    },
    arquivoHash: {
      type: String,
      required: [true, 'Hash do arquivo é obrigatório'],
      index: true,
    },
    totalRegistros: {
      type: Number,
      required: [true, 'Total de registros é obrigatório'],
      min: [0, 'Total de registros deve ser maior ou igual a zero'],
    },
    registrosImportados: {
      type: Number,
      default: 0,
      min: [0, 'Registros importados deve ser maior ou igual a zero'],
    },
    registrosDuplicados: {
      type: Number,
      default: 0,
      min: [0, 'Registros duplicados deve ser maior ou igual a zero'],
    },
    registrosErro: {
      type: Number,
      default: 0,
      min: [0, 'Registros com erro deve ser maior ou igual a zero'],
    },
    erros: {
      type: [importErrorSchema],
      default: [],
    },
    resumo: {
      type: importSummarySchema,
      required: true,
      default: () => ({ transacoesCreated: 0 }),
    },
  },
  {
    timestamps: true,
    collection: 'importacoes',
  }
);

importacaoSchema.index({ usuarioId: 1, createdAt: -1 });
importacaoSchema.index({ status: 1 });
importacaoSchema.index({ usuarioId: 1, arquivoHash: 1 });

export const ImportacaoModel = model<IImportacaoDocument>('Importacao', importacaoSchema);
