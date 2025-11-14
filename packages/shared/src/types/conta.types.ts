export const TipoConta = {
  CORRENTE: 'corrente',
  POUPANCA: 'poupanca',
  INVESTIMENTO: 'investimento',
  DINHEIRO: 'dinheiro',
  OUTRO: 'outro',
} as const;

export type TipoConta = (typeof TipoConta)[keyof typeof TipoConta];

export type Conta = {
  id: string;
  nome: string;
  tipo: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  cor: string;
  saldoInicial: number;
  saldoAtual: number;
  usuarioId: string;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateContaDTO = {
  nome: string;
  tipo: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  cor?: string;
  saldoInicial: number;
  usuarioId: string;
};

export type UpdateContaDTO = Partial<Omit<CreateContaDTO, 'usuarioId' | 'saldoInicial'>>;
