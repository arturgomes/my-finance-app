export type TipoImportacao = 'cartao' | 'extrato' | 'boleto';

export type StatusImportacao = 'processando' | 'concluido' | 'erro' | 'parcial';

export type FonteCategorizacao = 'manual' | 'custom' | 'default' | 'nenhuma';

export type ImportError = {
  linha?: number;
  campo?: string;
  valor?: string;
  erro: string;
};

export type ImportSummary = {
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
};

export type Importacao = {
  id: string;
  usuarioId: string;
  tipo: TipoImportacao;
  status: StatusImportacao;
  arquivoNome: string;
  totalRegistros: number;
  registrosImportados: number;
  registrosDuplicados: number;
  registrosErro: number;
  erros: ImportError[];
  resumo: ImportSummary;
  createdAt: string;
  updatedAt: string;
};

export type CreateImportacaoRequest = {
  tipo: TipoImportacao;
  arquivoNome: string;
  totalRegistros: number;
};

export type ImportacaoFilters = {
  tipo?: TipoImportacao;
  status?: StatusImportacao;
  limit?: number;
  offset?: number;
};

export type ListImportacoesResponse = {
  success: boolean;
  data: Importacao[];
  total: number;
};

export type ImportacaoResponse = Importacao;

export type GetImportacaoResponse = {
  success: boolean;
  data: Importacao;
};

export type CreditCardImportJSON = {
  cartao: {
    bandeira: string;
    ultimosDigitos: string;
    nome?: string;
    diaVencimento?: number;
    diaFechamento?: number;
    limite?: number;
  };
  transacoes: Array<{
    data: string;
    descricao: string;
    valor: number;
    parcelada: boolean;
    numeroParcelas?: number;
    parcelaAtual?: number;
    categoria?: string;
    estabelecimento?: string;
  }>;
};
