// ProgressBarLabel - Label with percentage

import { cn } from '../../utils/cn';
import { useProgressBar } from './ProgressBar.context';
import type { ProgressBarLabelProps } from './ProgressBar.types';

export function ProgressBarLabel({
  className,
  showPercentage = true,
  label = 'Progresso',
}: ProgressBarLabelProps) {
  const { percentual } = useProgressBar();

  return (
    <div className={cn('flex justify-between text-sm text-gray-600', className)}>
      <span>{label}</span>
      {showPercentage && <span className="font-medium">{percentual.toFixed(1)}%</span>}
    </div>
  );
}
