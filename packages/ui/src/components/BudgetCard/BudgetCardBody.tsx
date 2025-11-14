// BudgetCardBody - Layout component

import { cn } from '../../utils/cn';
import type { BudgetCardBodyProps } from './BudgetCard.types';

export function BudgetCardBody({ children, className }: BudgetCardBodyProps) {
  return <div className={cn('mb-3 space-y-3', className)}>{children}</div>;
}
