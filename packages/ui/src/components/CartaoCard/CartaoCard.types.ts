// CartaoCard Types - Domain Component

import type { BandeiraCartao, TipoCartao } from '@my-billings/shared';

export type Cartao = {
  _id: string;
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  ativo: boolean;
};

export type FaturaData = {
  faturaAtual: number;
  limiteDisponivel: number;
  percentualUso: number;
  alertaLimite: boolean;
};

export type CartaoCardContextValue = {
  cartao: Cartao;
  faturaData?: FaturaData;
};

export type CartaoCardRootProps = {
  cartao: Cartao;
  faturaData?: FaturaData;
  children: React.ReactNode;
  className?: string;
};

export type CartaoCardHeaderProps = {
  children: React.ReactNode;
  className?: string;
};

export type CartaoCardBodyProps = {
  children: React.ReactNode;
  className?: string;
};

export type CartaoCardFooterProps = {
  children: React.ReactNode;
  className?: string;
};

export type CartaoCardTitleProps = {
  className?: string;
};

export type CartaoCardBadgesProps = {
  className?: string;
};

export type CartaoCardInfoProps = {
  className?: string;
};

export type CartaoCardLimiteProps = {
  className?: string;
};

export type CartaoCardActionsProps = {
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
  className?: string;
  children?: React.ReactNode;
};
