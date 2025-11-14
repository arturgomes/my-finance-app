// EmprestimoCardRoot - Context Provider

import { useMemo } from 'react';
import { cn } from '../../utils/cn';
import { EmprestimoCardContext } from './EmprestimoCard.context';
import type { EmprestimoCardRootProps } from './EmprestimoCard.types';

export function EmprestimoCardRoot({ emprestimo, children, className }: EmprestimoCardRootProps) {
  if (!emprestimo) {
    throw new Error('EmprestimoCard.Root requires a valid emprestimo');
  }

  const contextValue = useMemo(() => ({ emprestimo }), [emprestimo]);

  return (
    <EmprestimoCardContext.Provider value={contextValue}>
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md',
          className
        )}
      >
        {children}
      </div>
    </EmprestimoCardContext.Provider>
  );
}
