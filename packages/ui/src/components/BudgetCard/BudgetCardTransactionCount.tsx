// BudgetCardTransactionCount - Displays transaction count if available

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardTransactionCountProps } from './BudgetCard.types';

export function BudgetCardTransactionCount({ className }: BudgetCardTransactionCountProps) {
  const { budget } = useBudgetCard();

  if (budget.transacoes === undefined) {
    return null;
  }

  return (
    <div className={cn('text-sm text-gray-600', className)}>
      <span className="font-medium">{budget.transacoes}</span>{' '}
      {budget.transacoes === 1 ? 'transação' : 'transações'}
    </div>
  );
}
