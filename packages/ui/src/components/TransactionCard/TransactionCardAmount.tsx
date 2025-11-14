// TransactionCardAmount - Formatted amount with color based on type

import { cn } from '../../utils/cn';
import { useTransactionCard } from './TransactionCard.context';
import type { TransactionCardAmountProps } from './TransactionCard.types';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function TransactionCardAmount({ className }: TransactionCardAmountProps) {
  const { transaction } = useTransactionCard();

  const isReceita = transaction.tipo === 'receita';

  return (
    <div
      className={cn('text-2xl font-bold', isReceita ? 'text-green-600' : 'text-red-600', className)}
    >
      {isReceita ? '+' : '-'} {formatCurrency(Math.abs(transaction.valor))}
    </div>
  );
}
