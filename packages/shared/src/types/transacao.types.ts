export type TipoTransacao = 'receita' | 'despesa' | 'transferencia';
export type StatusTransacao = 'pendente' | 'efetivada' | 'cancelada';
export type MeioPagamento =
  | 'dinheiro'
  | 'pix'
  | 'cartao'
  | 'debito_conta'
  | 'ted_doc'
  | 'boleto'
  | 'saque';

export type Anexo = {
  nome: string;
  url: string;
  tipo: string;
};

export type Transacao = {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  dataEfetivacao?: string;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: string;
  contaId?: string;
  cartaoId?: string;
  contaDestinoId?: string;
  usuarioId: string;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  parcelaAtual?: number;
  tags: string[];
  anexos: Anexo[];
  status?: StatusTransacao;
  observacoes?: string;
  createdAt: string;
  updatedAt: string;
  conta?: {
    id: string;
    nome: string;
    tipo: string;
    banco?: string;
  };
  cartao?: {
    id: string;
    nome: string;
    ultimosDigitos: string;
    bandeira: string;
  };
  contaDestino?: {
    id: string;
    nome: string;
    tipo: string;
    banco?: string;
  };
};

export type CreateTransacaoRequest = {
  descricao: string;
  valor: number;
  data: string;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: string;
  contaId?: string;
  cartaoId?: string;
  contaDestinoId?: string;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  mesesRecorrencia?: number;
  tags?: string[];
  observacoes?: string;
};

export type UpdateTransacaoRequest = Partial<{
  descricao: string;
  valor: number;
  data: string;
  categoriaId: string;
  tags: string[];
  observacoes: string;
}>;

export type TransacaoFilters = {
  tipo?: TipoTransacao;
  meioPagamento?: MeioPagamento;
  status?: StatusTransacao;
  categoriaId?: string;
  contaId?: string;
  cartaoId?: string;
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  limit?: number;
};

export type CreateTransacaoResponse = {
  success: boolean;
  message: string;
  data: {
    transacaoId: string;
    numeroParcelas?: number;
  };
};

export type CreateRecorrenciaResponse = {
  success: boolean;
  message: string;
  data: {
    transacaoIds: string[];
    quantidade: number;
  };
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ListTransacoesResponse = {
  success: boolean;
  data: Transacao[];
  total: number;
  pagination?: PaginationMeta;
};

export type GetTransacaoResponse = {
  success: boolean;
  data: Transacao;
};

export type UpdateTransacaoResponse = {
  success: boolean;
  message: string;
};

export type DeleteTransacaoResponse = {
  success: boolean;
  message: string;
  data?: {
    deletedCount: number;
  };
};

export type StatusParcela = 'pendente' | 'paga' | 'atrasada';

export type Parcela = {
  id: string;
  numero: number;
  valor: number;
  dataVencimento: string;
  dataPagamento?: string;
  status: StatusParcela;
  emprestimoId?: string;
  transacaoId?: string;
  createdAt: string;
  updatedAt: string;
};

export type ListParcelasResponse = {
  success: boolean;
  data: Parcela[];
  total: number;
};

export type PagarParcelaResponse = {
  success: boolean;
  message: string;
};

export type ValidationError = {
  field: string;
  message: string;
};

export type TransacaoErrorResponse = {
  error: string;
  validationErrors?: ValidationError[];
  details?: string;
};

export type MeioPagamentoRules = {
  requiresConta: boolean;
  requiresCartao: boolean;
  statusInicial: 'pendente' | 'efetivada';
  suportaParcelas: boolean;
  validaTipo?: TipoTransacao[];
};

export const MEIO_PAGAMENTO_RULES: Record<MeioPagamento, MeioPagamentoRules> = {
  dinheiro: {
    requiresConta: false,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
  },
  pix: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
  },
  cartao: {
    requiresConta: false,
    requiresCartao: true,
    statusInicial: 'pendente',
    suportaParcelas: true,
  },
  debito_conta: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
  },
  saque: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
    validaTipo: ['despesa'],
  },
  ted_doc: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'pendente',
    suportaParcelas: false,
  },
  boleto: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'pendente',
    suportaParcelas: false,
  },
};

export const MEIO_PAGAMENTO_LABELS: Record<MeioPagamento, string> = {
  dinheiro: 'Dinheiro',
  pix: 'PIX',
  cartao: 'Cartão de Crédito',
  debito_conta: 'Débito em Conta',
  ted_doc: 'TED/DOC',
  boleto: 'Boleto',
  saque: 'Saque',
};

export const TIPO_TRANSACAO_LABELS: Record<TipoTransacao, string> = {
  receita: 'Receita',
  despesa: 'Despesa',
  transferencia: 'Transferência',
};

export const STATUS_TRANSACAO_LABELS: Record<StatusTransacao, string> = {
  pendente: 'Pendente',
  efetivada: 'Efetivada',
  cancelada: 'Cancelada',
};
