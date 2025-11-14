export type CreditCardImportSchema = {
  cartao: {
    bandeira: 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard' | 'outro';
    ultimosDigitos: string;
    nome?: string;
    limite?: number;
    diaVencimento?: number;
    diaFechamento?: number;
  };
  fatura?: {
    mes: number;
    ano: number;
    dataVencimento: string;
    valorTotal: number;
  };
  transacoes: Array<{
    data: string;
    descricao: string;
    valor: number;
    categoria?: string;
    estabelecimento?: string;
    parcelada?: boolean;
    numeroParcelas?: number;
    parcelaAtual?: number;
  }>;
};

export type BankStatementImportSchema = {
  conta: {
    banco: string;
    numeroConta: string;
    agencia?: string;
    tipo: 'corrente' | 'poupanca' | 'investimento' | 'dinheiro' | 'outro';
    nome?: string;
  };
  extrato: {
    dataInicio: string;
    dataFim: string;
    saldoInicial: number;
    saldoFinal: number;
  };
  transacoes: Array<{
    data: string;
    descricao: string;
    valor: number;
    tipo: 'receita' | 'despesa' | 'transferencia';
    categoria?: string;
  }>;
};

export type BoletoImportSchema = {
  boletos: Array<{
    codigoBarras: string;
    valor: number;
    dataVencimento: string;
    descricao: string;
    tipo?:
      | 'agua'
      | 'luz'
      | 'gas'
      | 'internet'
      | 'telefone'
      | 'condominio'
      | 'iptu'
      | 'aluguel'
      | 'outros';
    beneficiario?: string;
    dataPagamento?: string;
    contaPagamento?: string;
  }>;
};
