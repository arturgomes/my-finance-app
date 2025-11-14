export const TipoCartao = {
  CREDITO: 'credito',
  DEBITO: 'debito',
  CREDITO_DEBITO: 'credito_debito',
} as const;

export type TipoCartao = (typeof TipoCartao)[keyof typeof TipoCartao];

export const BandeiraCartao = {
  VISA: 'visa',
  MASTERCARD: 'mastercard',
  ELO: 'elo',
  AMEX: 'amex',
  HIPERCARD: 'hipercard',
  OUTRO: 'outro',
} as const;

export type BandeiraCartao = (typeof BandeiraCartao)[keyof typeof BandeiraCartao];

export type Cartao = {
  id: string;
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  usuarioId: string;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateCartaoDTO = {
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  usuarioId: string;
};

export type UpdateCartaoDTO = Partial<Omit<CreateCartaoDTO, 'usuarioId'>>;

export type CartaoConsumo = {
  _id: string;
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  limite?: number;
  consumoMensal: number;
  percentualUtilizado: number;
  alertaLimite: boolean;
  transacoes?: Array<{
    _id: string;
    descricao: string;
    valor: number;
    data: string;
    categoriaId: string;
    status: string;
  }>;
};

export type ConsumoMensalData = {
  mes: string;
  cartoes: CartaoConsumo[];
  totalGeral: number;
};
