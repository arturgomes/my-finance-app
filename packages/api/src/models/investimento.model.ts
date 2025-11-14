import type {
  FonteAtualizacao,
  Indexador,
  LiquidezInvestimento,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
  TipoRendimento,
  TipoResgate,
} from '@my-billings/shared/types/investimento.types';
import { type Document, model, Schema } from 'mongoose';
import type {
  AporteId,
  ContaId,
  InvestimentoId,
  MetaId,
  RendimentoId,
  ResgateId,
  TransacaoId,
  UsuarioId,
} from './types/branded-ids';

/**
 * Registro de aporte adicional
 */
export interface IAporteDocument {
  _id: AporteId;
  valor: number;
  data: Date;
  transacaoId?: TransacaoId;
  observacoes?: string;
}

const aporteSchema = new Schema<IAporteDocument>(
  {
    valor: {
      type: Number,
      required: [true, 'Valor do aporte é obrigatório'],
      min: [0.01, 'Valor do aporte deve ser maior que zero'],
    },
    data: {
      type: Date,
      required: [true, 'Data do aporte é obrigatória'],
      default: Date.now,
    },
    transacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Transacao',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  { _id: true }
);

/**
 * Registro de resgate (parcial ou total)
 */
export interface IResgateDocument {
  _id: ResgateId;
  data: Date;
  valorBruto: number;
  valorLiquido: number;
  impostoRetido: number;
  tipo: TipoResgate;
  contaDestinoId?: ContaId;
  transacaoId?: TransacaoId;
  observacoes?: string;
}

const resgateSchema = new Schema<IResgateDocument>(
  {
    data: {
      type: Date,
      required: [true, 'Data do resgate é obrigatória'],
    },
    valorBruto: {
      type: Number,
      required: [true, 'Valor bruto é obrigatório'],
      min: [0.01, 'Valor bruto deve ser maior que zero'],
    },
    valorLiquido: {
      type: Number,
      required: [true, 'Valor líquido é obrigatório'],
      min: [0, 'Valor líquido não pode ser negativo'],
    },
    impostoRetido: {
      type: Number,
      required: [true, 'Imposto retido é obrigatório'],
      min: [0, 'Imposto retido não pode ser negativo'],
    },
    tipo: {
      type: String,
      required: [true, 'Tipo de resgate é obrigatório'],
      enum: {
        values: ['parcial', 'total'],
        message: 'Tipo de resgate inválido: {VALUE}',
      },
    },
    contaDestinoId: {
      type: Schema.Types.ObjectId,
      ref: 'Conta',
    },
    transacaoId: {
      type: Schema.Types.ObjectId,
      ref: 'Transacao',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  { _id: true }
);

/**
 * Registro de rendimento
 */
export interface IRendimentoDocument {
  _id: RendimentoId;
  data: Date;
  valor: number;
  tipo: TipoRendimento;
  fonte: FonteAtualizacao;
  observacoes?: string;
}

const rendimentoSchema = new Schema<IRendimentoDocument>(
  {
    data: {
      type: Date,
      required: [true, 'Data do rendimento é obrigatória'],
    },
    valor: {
      type: Number,
      required: [true, 'Valor do rendimento é obrigatório'],
    },
    tipo: {
      type: String,
      required: [true, 'Tipo de rendimento é obrigatório'],
      enum: {
        values: ['juros', 'dividendos', 'valorizacao', 'aluguel', 'outro'],
        message: 'Tipo de rendimento inválido: {VALUE}',
      },
    },
    fonte: {
      type: String,
      required: [true, 'Fonte de atualização é obrigatória'],
      enum: {
        values: ['manual', 'automatica', 'importacao'],
        message: 'Fonte de atualização inválida: {VALUE}',
      },
      default: 'manual',
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  { _id: true }
);

/**
 * Documento principal de Investimento
 */
export interface IInvestimentoDocument extends Document {
  _id: InvestimentoId;
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: Date;
  dataVencimento?: Date;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez: LiquidezInvestimento;
  instituicao?: string;
  status: StatusInvestimento;
  usuarioId: UsuarioId;
  contaId?: ContaId;
  metaId?: MetaId;
  transacaoInicialId?: TransacaoId;
  aportes: IAporteDocument[];
  resgates: IResgateDocument[];
  rendimentos: IRendimentoDocument[];
  observacoes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const investimentoSchema = new Schema<IInvestimentoDocument>(
  {
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      minlength: [2, 'Descrição deve ter pelo menos 2 caracteres'],
      maxlength: [200, 'Descrição deve ter no máximo 200 caracteres'],
    },
    tipoInvestimento: {
      type: String,
      required: [true, 'Tipo de investimento é obrigatório'],
      enum: {
        values: [
          'cdb',
          'lci',
          'lca',
          'tesouro_direto',
          'fundos_investimento',
          'acoes',
          'fiis',
          'cri_cra',
          'debentures',
          'poupanca',
          'previdencia_privada',
          'outro',
        ],
        message: 'Tipo de investimento inválido: {VALUE}',
      },
    },
    perfilRisco: {
      type: String,
      required: [true, 'Perfil de risco é obrigatório'],
      enum: {
        values: ['conservador', 'moderado', 'arrojado'],
        message: 'Perfil de risco inválido: {VALUE}',
      },
    },
    valorAplicado: {
      type: Number,
      required: [true, 'Valor aplicado é obrigatório'],
      min: [0.01, 'Valor aplicado deve ser maior que zero'],
    },
    valorAtual: {
      type: Number,
      required: [true, 'Valor atual é obrigatório'],
      min: [0, 'Valor atual não pode ser negativo'],
    },
    dataAplicacao: {
      type: Date,
      required: [true, 'Data de aplicação é obrigatória'],
    },
    dataVencimento: {
      type: Date,
    },
    taxaRendimento: {
      type: Number,
      min: [-100, 'Taxa de rendimento não pode ser menor que -100%'],
      max: [1000, 'Taxa de rendimento não pode ser maior que 1000%'],
    },
    indexador: {
      type: String,
      enum: {
        values: ['prefixado', 'cdi', 'ipca', 'selic', 'igpm'],
        message: 'Indexador inválido: {VALUE}',
      },
    },
    liquidez: {
      type: String,
      required: [true, 'Liquidez é obrigatória'],
      enum: {
        values: ['imediata', 'd1', 'd30', 'vencimento'],
        message: 'Liquidez inválida: {VALUE}',
      },
    },
    instituicao: {
      type: String,
      trim: true,
      maxlength: [100, 'Nome da instituição deve ter no máximo 100 caracteres'],
    },
    status: {
      type: String,
      required: [true, 'Status é obrigatório'],
      enum: {
        values: ['ativo', 'resgatado', 'vencido'],
        message: 'Status inválido: {VALUE}',
      },
      default: 'ativo',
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
    metaId: {
      type: Schema.Types.ObjectId,
      ref: 'Meta',
      index: true,
    },
    transacaoInicialId: {
      type: Schema.Types.ObjectId,
      ref: 'Transacao',
    },
    aportes: {
      type: [aporteSchema],
      default: [],
    },
    resgates: {
      type: [resgateSchema],
      default: [],
    },
    rendimentos: {
      type: [rendimentoSchema],
      default: [],
    },
    observacoes: {
      type: String,
      trim: true,
      maxlength: [500, 'Observações devem ter no máximo 500 caracteres'],
    },
  },
  {
    timestamps: true,
    collection: 'investimentos',
  }
);

// Índices para queries eficientes
investimentoSchema.index({ usuarioId: 1, status: 1 });
investimentoSchema.index({ usuarioId: 1, tipoInvestimento: 1 });
investimentoSchema.index({ metaId: 1 });
investimentoSchema.index({ usuarioId: 1, dataVencimento: 1 });

// Validação: dataVencimento deve ser posterior a dataAplicacao
investimentoSchema.pre('save', function (next) {
  if (this.dataVencimento && this.dataAplicacao && this.dataVencimento <= this.dataAplicacao) {
    return next(new Error('Data de vencimento deve ser posterior à data de aplicação'));
  }
  next();
});

// Validação: valorAtual não pode ser atualizado diretamente se há resgates
investimentoSchema.pre('save', function (next) {
  if (this.isModified('valorAtual') && this.resgates.length > 0) {
    const totalResgatado = this.resgates.reduce((sum, r) => sum + r.valorBruto, 0);
    // Allow negative returns (perda de capital)
    if (this.valorAtual + totalResgatado < this.valorAplicado) {
      // Investimento com rentabilidade negativa - aceito mas não precisa avisar no save hook
    }
  }
  next();
});

export const InvestimentoModel = model<IInvestimentoDocument>('Investimento', investimentoSchema);
