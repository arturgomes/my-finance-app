// TransactionCardRoot - Context Provider

import { useMemo } from 'react';
import { cn } from '../../utils/cn';
import { TransactionCardContext } from './TransactionCard.context';
import type { TransactionCardRootProps } from './TransactionCard.types';

export function TransactionCardRoot({
  transaction,
  children,
  className,
}: TransactionCardRootProps) {
  if (!transaction) {
    throw new Error('TransactionCard.Root requires a valid transaction');
  }

  const contextValue = useMemo(() => ({ transaction }), [transaction]);

  return (
    <TransactionCardContext.Provider value={contextValue}>
      <div className={cn('p-4', className)}>{children}</div>
    </TransactionCardContext.Provider>
  );
}
