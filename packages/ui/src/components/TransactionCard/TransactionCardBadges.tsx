// TransactionCardBadges - Status and installment badges from context

import { cn } from '../../utils/cn';
import { Badge } from '../Badge';
import { useTransactionCard } from './TransactionCard.context';
import type { TransactionCardBadgesProps } from './TransactionCard.types';

const STATUS_COLORS = {
  pendente: 'bg-yellow-100 text-yellow-800',
  efetivada: 'bg-green-100 text-green-800',
  cancelada: 'bg-red-100 text-red-800',
} as const;

const STATUS_LABELS = {
  pendente: 'Pendente',
  efetivada: 'Efetivada',
  cancelada: 'Cancelada',
} as const;

export function TransactionCardBadges({ className }: TransactionCardBadgesProps) {
  const { transaction } = useTransactionCard();

  return (
    <div className={cn('flex gap-2', className)}>
      <Badge className={transaction.status ? STATUS_COLORS[transaction.status] : ''}>
        {transaction.status ? STATUS_LABELS[transaction.status] : 'Desconhecido'}
      </Badge>
      {transaction.parcelada && transaction.parcelaAtual && transaction.numeroParcelas && (
        <Badge className="bg-blue-100 text-blue-800">
          {transaction.parcelaAtual}/{transaction.numeroParcelas}
        </Badge>
      )}
    </div>
  );
}
