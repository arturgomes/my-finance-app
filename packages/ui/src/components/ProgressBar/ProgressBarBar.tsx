// ProgressBarBar - Visual bar component

import { cn } from '../../utils/cn';
import { useProgressBar } from './ProgressBar.context';
import type { ProgressBarBarProps } from './ProgressBar.types';

const COLOR_MAP = {
  verde: 'bg-green-500',
  amarelo: 'bg-yellow-500',
  vermelho: 'bg-red-500',
  vermelho_escuro: 'bg-red-700',
} as const;

export function ProgressBarBar({ className }: ProgressBarBarProps) {
  const { percentual, cor } = useProgressBar();
  const displayPercentual = Math.min(percentual, 100);

  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-gray-200', className)}>
      <div
        className={cn('h-full transition-all duration-300', COLOR_MAP[cor])}
        style={{ width: `${displayPercentual}%` }}
      />
    </div>
  );
}
