// TransactionCard Context - Eliminates prop drilling

import { createContext, useContext } from 'react';
import type { TransactionCardContextValue } from './TransactionCard.types';

export const TransactionCardContext = createContext<TransactionCardContextValue | null>(null);

export function useTransactionCard(): TransactionCardContextValue {
  const context = useContext(TransactionCardContext);
  if (!context) {
    throw new Error('TransactionCard.* components must be used within TransactionCard.Root');
  }
  return context;
}
