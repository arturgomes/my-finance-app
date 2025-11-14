// BudgetCardFooter - Layout component

import { cn } from '../../utils/cn';
import type { BudgetCardFooterProps } from './BudgetCard.types';

export function BudgetCardFooter({ children, className }: BudgetCardFooterProps) {
  return (
    <div className={cn('flex items-center justify-between border-t pt-3', className)}>
      {children}
    </div>
  );
}
