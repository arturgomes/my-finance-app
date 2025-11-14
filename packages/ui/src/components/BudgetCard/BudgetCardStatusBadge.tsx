// BudgetCardStatusBadge - Visual status indicator

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardStatusBadgeProps } from './BudgetCard.types';

const STATUS_CONFIG = {
  'no-limite': {
    label: 'No Limite',
    color: 'bg-green-100 text-green-800',
  },
  'proximo-limite': {
    label: 'Próximo ao Limite',
    color: 'bg-yellow-100 text-yellow-800',
  },
  estourado: {
    label: 'Estourado',
    color: 'bg-red-100 text-red-800',
  },
} as const;

export function BudgetCardStatusBadge({ className }: BudgetCardStatusBadgeProps) {
  const { status } = useBudgetCard();

  const config = STATUS_CONFIG[status];

  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', config.color, className)}>
      {config.label}
    </span>
  );
}
