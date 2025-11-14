// TransactionCardTitle - Renders transaction.descricao from context

import { cn } from '../../utils/cn';
import { useTransactionCard } from './TransactionCard.context';
import type { TransactionCardTitleProps } from './TransactionCard.types';

export function TransactionCardTitle({ className }: TransactionCardTitleProps) {
  const { transaction } = useTransactionCard();

  return (
    <h3 className={cn('text-lg font-semibold text-gray-900', className)}>
      {transaction.descricao}
    </h3>
  );
}
