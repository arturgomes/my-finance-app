// TransactionCardHeader - Layout component

import { cn } from '../../utils/cn';
import type { TransactionCardHeaderProps } from './TransactionCard.types';

export function TransactionCardHeader({ children, className }: TransactionCardHeaderProps) {
  return <div className={cn('mb-3 flex items-start justify-between', className)}>{children}</div>;
}
