// TransactionCardFooter - Layout component

import { cn } from '../../utils/cn';
import type { TransactionCardFooterProps } from './TransactionCard.types';

export function TransactionCardFooter({ children, className }: TransactionCardFooterProps) {
  return (
    <div className={cn('flex items-center justify-between border-t pt-3', className)}>
      {children}
    </div>
  );
}
