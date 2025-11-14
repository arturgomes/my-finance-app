// TransactionCardBody - Layout component

import { cn } from '../../utils/cn';
import type { TransactionCardBodyProps } from './TransactionCard.types';

export function TransactionCardBody({ children, className }: TransactionCardBodyProps) {
  return <div className={cn('mb-3 space-y-2', className)}>{children}</div>;
}
