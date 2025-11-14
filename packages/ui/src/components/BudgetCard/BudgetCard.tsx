// BudgetCard - Namespace export

import { BudgetCardActions } from './BudgetCardActions';
import { BudgetCardAmounts } from './BudgetCardAmounts';
import { BudgetCardBody } from './BudgetCardBody';
import { BudgetCardCategory } from './BudgetCardCategory';
import { BudgetCardFooter } from './BudgetCardFooter';
import { BudgetCardHeader } from './BudgetCardHeader';
import { BudgetCardPeriod } from './BudgetCardPeriod';
import { BudgetCardProgressBar } from './BudgetCardProgressBar';
import { BudgetCardRoot } from './BudgetCardRoot';
import { BudgetCardStatusBadge } from './BudgetCardStatusBadge';
import { BudgetCardTransactionCount } from './BudgetCardTransactionCount';

export const BudgetCard = {
  Root: BudgetCardRoot,
  Header: BudgetCardHeader,
  Body: BudgetCardBody,
  Footer: BudgetCardFooter,
  Category: BudgetCardCategory,
  ProgressBar: BudgetCardProgressBar,
  Amounts: BudgetCardAmounts,
  StatusBadge: BudgetCardStatusBadge,
  Period: BudgetCardPeriod,
  TransactionCount: BudgetCardTransactionCount,
  Actions: BudgetCardActions,
};
