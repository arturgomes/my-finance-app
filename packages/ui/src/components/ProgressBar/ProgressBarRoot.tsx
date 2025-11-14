// ProgressBarRoot - Container component

import { useMemo } from 'react';
import { cn } from '../../utils/cn';
import { ProgressBarProvider } from './ProgressBar.context';
import type { ProgressBarRootProps } from './ProgressBar.types';

export function ProgressBarRoot({ percentual, cor, children, className }: ProgressBarRootProps) {
  const contextValue = useMemo(
    () => ({
      percentual,
      cor,
    }),
    [percentual, cor]
  );

  return (
    <ProgressBarProvider value={contextValue}>
      <div className={cn('space-y-1', className)}>{children}</div>
    </ProgressBarProvider>
  );
}
