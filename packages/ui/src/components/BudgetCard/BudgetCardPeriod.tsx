// BudgetCardPeriod - Renders budget.periodo

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardPeriodProps } from './BudgetCard.types';

export function BudgetCardPeriod({ className }: BudgetCardPeriodProps) {
  const { budget } = useBudgetCard();

  return (
    <div className={cn('text-sm text-gray-600', className)}>
      <span className="font-medium">Período:</span> {budget.periodo}
    </div>
  );
}
