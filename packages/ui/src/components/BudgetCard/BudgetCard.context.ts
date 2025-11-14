// BudgetCard Context - Eliminates prop drilling

import { createContext, useContext } from 'react';
import type { BudgetCardContextValue } from './BudgetCard.types';

export const BudgetCardContext = createContext<BudgetCardContextValue | null>(null);

export function useBudgetCard(): BudgetCardContextValue {
  const context = useContext(BudgetCardContext);
  if (!context) {
    throw new Error('BudgetCard.* components must be used within BudgetCard.Root');
  }
  return context;
}
