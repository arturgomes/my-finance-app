// BudgetCard Types - Domain Component

export type BudgetStatus = 'no-limite' | 'proximo-limite' | 'estourado';

export type Budget = {
  id: string;
  categoria: string;
  limite: number;
  gasto: number;
  periodo: string;
  cor?: string;
  icon?: string;
  transacoes?: number;
};

export type BudgetCardContextValue = {
  budget: Budget;
  percentual: number;
  status: BudgetStatus;
  saldo: number;
};

export type BudgetCardRootProps = {
  budget: Budget;
  children: React.ReactNode;
  className?: string;
};

export type BudgetCardHeaderProps = {
  children: React.ReactNode;
  className?: string;
};

export type BudgetCardBodyProps = {
  children: React.ReactNode;
  className?: string;
};

export type BudgetCardFooterProps = {
  children: React.ReactNode;
  className?: string;
};

export type BudgetCardCategoryProps = {
  className?: string;
};

export type BudgetCardProgressBarProps = {
  className?: string;
  showLabel?: boolean;
};

export type BudgetCardAmountsProps = {
  className?: string;
};

export type BudgetCardStatusBadgeProps = {
  className?: string;
};

export type BudgetCardPeriodProps = {
  className?: string;
};

export type BudgetCardTransactionCountProps = {
  className?: string;
};

export type BudgetCardActionsProps = {
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onViewTransactions?: (id: string) => void;
  className?: string;
};
