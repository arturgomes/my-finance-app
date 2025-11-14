export type TipoBoleto =
  | 'agua'
  | 'luz'
  | 'gas'
  | 'internet'
  | 'telefone'
  | 'condominio'
  | 'iptu'
  | 'aluguel'
  | 'outros';

export type StatusBoleto = 'pendente' | 'pago' | 'vencido' | 'cancelado';

export type Boleto = {
  _id: string;
  descricao: string;
  tipo: TipoBoleto;
  codigoBarras?: string;
  valor: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  dataEmissao: Date;
  status: StatusBoleto;
  usuarioId: string;
  contaId?: string;
  categoriaId: string;
  transacaoId?: string;
  recorrente: boolean;
  diaVencimentoRecorrente?: number;
  fornecedor?: string;
  numeroCliente?: string;
  mesReferencia?: string;
  observacoes?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateBoletoRequest = {
  descricao: string;
  tipo: TipoBoleto;
  valor: number;
  dataVencimento: string;
  dataEmissao: string;
  categoriaId?: string;
  recorrente: boolean;
  diaVencimentoRecorrente?: number;
  fornecedor?: string;
  codigoBarras?: string;
  contaId?: string;
  numeroCliente?: string;
  mesReferencia?: string;
  observacoes?: string;
};

export type UpdateBoletoRequest = {
  descricao?: string;
  observacoes?: string;
  status?: StatusBoleto;
};

export type PayBoletoRequest = {
  dataPagamento?: string;
  contaId?: string;
};

export type MarkBoletoAsPaidRequest = {
  dataPagamento?: string;
};

export type BoletoFilters = {
  status?: StatusBoleto;
  tipo?: TipoBoleto;
  search?: string;
};

export type ListBoletosResponse = {
  success: boolean;
  data: Boleto[];
};

export type GetBoletoResponse = {
  success: boolean;
  data: Boleto;
};

export type CreateBoletoResponse = {
  success: boolean;
  message: string;
  data: Boleto;
};

export type UpdateBoletoResponse = {
  success: boolean;
  message: string;
  data: Boleto;
};

export type DeleteBoletoResponse = {
  success: boolean;
  message: string;
};

export type PayBoletoResponse = {
  success: boolean;
  message: string;
  data: {
    boleto: Boleto;
    transacao: unknown;
  };
};

export type MarkBoletoAsPaidResponse = {
  success: boolean;
  message: string;
  data: Boleto;
};

export type CancelBoletoResponse = {
  success: boolean;
  message: string;
  data: Boleto;
};
