// BudgetCardProgressBar - Visual progress indicator with computed percentual

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardProgressBarProps } from './BudgetCard.types';

const STATUS_COLORS = {
  'no-limite': 'bg-green-500',
  'proximo-limite': 'bg-yellow-500',
  estourado: 'bg-red-500',
} as const;

export function BudgetCardProgressBar({ className, showLabel = true }: BudgetCardProgressBarProps) {
  const { percentual, status } = useBudgetCard();

  const displayPercentual = Math.min(percentual, 100);
  const formattedPercentual = percentual.toFixed(1);

  return (
    <div className={cn('space-y-1', className)}>
      {showLabel && (
        <div className="flex justify-between text-sm text-gray-600">
          <span>Progresso</span>
          <span className="font-medium">{formattedPercentual}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className={cn('h-full transition-all duration-300', STATUS_COLORS[status])}
          style={{ width: `${displayPercentual}%` }}
        />
      </div>
    </div>
  );
}
