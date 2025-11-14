// TransactionCard Types - Domain Component

import type { Transacao } from '@my-billings/shared/types/transacao.types';

export type TransactionCardContextValue = {
  transaction: Transacao;
};

export type TransactionCardRootProps = {
  transaction: Transacao;
  children: React.ReactNode;
  className?: string;
};

export type TransactionCardHeaderProps = {
  children: React.ReactNode;
  className?: string;
};

export type TransactionCardBodyProps = {
  children: React.ReactNode;
  className?: string;
};

export type TransactionCardFooterProps = {
  children: React.ReactNode;
  className?: string;
};

export type TransactionCardTitleProps = {
  className?: string;
};

export type TransactionCardBadgesProps = {
  className?: string;
};

export type TransactionCardMetaProps = {
  className?: string;
};

export type TransactionCardPaymentDetailsProps = {
  className?: string;
};

export type TransactionCardAmountProps = {
  className?: string;
};

export type TransactionCardActionsProps = {
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEfetivar?: (id: string) => void;
  onCancelar?: (id: string) => void;
  className?: string;
};
