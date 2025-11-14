// BudgetCardRoot - Context Provider with computed values

import { useMemo } from 'react';
import { cn } from '../../utils/cn';
import { BudgetCardContext } from './BudgetCard.context';
import type { BudgetCardRootProps, BudgetStatus } from './BudgetCard.types';

function calculateStatus(percentual: number): BudgetStatus {
  if (percentual >= 100) return 'estourado';
  if (percentual >= 80) return 'proximo-limite';
  return 'no-limite';
}

export function BudgetCardRoot({ budget, children, className }: BudgetCardRootProps) {
  if (!budget) {
    throw new Error('BudgetCard.Root requires a valid budget');
  }

  const contextValue = useMemo(() => {
    const percentual = budget.limite > 0 ? (budget.gasto / budget.limite) * 100 : 0;
    const saldo = budget.limite - budget.gasto;
    const status = calculateStatus(percentual);

    return {
      budget,
      percentual,
      status,
      saldo,
    };
  }, [budget]);

  return (
    <BudgetCardContext.Provider value={contextValue}>
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md',
          className
        )}
      >
        {children}
      </div>
    </BudgetCardContext.Provider>
  );
}
