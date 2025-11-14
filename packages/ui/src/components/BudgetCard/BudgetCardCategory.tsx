// BudgetCardCategory - Renders budget.categoria with optional icon

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardCategoryProps } from './BudgetCard.types';

export function BudgetCardCategory({ className }: BudgetCardCategoryProps) {
  const { budget } = useBudgetCard();

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {budget.icon && <span className="text-2xl">{budget.icon}</span>}
      <h3 className="text-lg font-semibold text-gray-900">{budget.categoria}</h3>
    </div>
  );
}
