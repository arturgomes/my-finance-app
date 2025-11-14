// BudgetCardActions - Action buttons (only requires callbacks, reads budget from context)

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardActionsProps } from './BudgetCard.types';

export function BudgetCardActions({
  onEdit,
  onDelete,
  onViewTransactions,
  className,
}: BudgetCardActionsProps) {
  const { budget } = useBudgetCard();

  return (
    <div className={cn('flex gap-2', className)}>
      {onViewTransactions && (
        <button
          type="button"
          onClick={() => onViewTransactions(budget.id)}
          className="rounded bg-blue-500 px-3 py-1 text-sm font-medium text-white hover:bg-blue-600"
        >
          Ver Transações
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(budget.id)}
          className="rounded bg-gray-500 px-3 py-1 text-sm font-medium text-white hover:bg-gray-600"
        >
          Editar
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(budget.id)}
          className="rounded bg-red-500 px-3 py-1 text-sm font-medium text-white hover:bg-red-600"
        >
          Excluir
        </button>
      )}
    </div>
  );
}
