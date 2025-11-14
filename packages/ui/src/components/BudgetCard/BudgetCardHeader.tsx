// BudgetCardHeader - Layout component

import { cn } from '../../utils/cn';
import type { BudgetCardHeaderProps } from './BudgetCard.types';

export function BudgetCardHeader({ children, className }: BudgetCardHeaderProps) {
  return <div className={cn('mb-3 flex items-start justify-between', className)}>{children}</div>;
}
