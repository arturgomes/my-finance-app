// TransactionCardMeta - Date, payment method, and tags from context

import { cn } from '../../utils/cn';
import { getPaymentMethodDisplay } from './payment-method.utils';
import { useTransactionCard } from './TransactionCard.context';
import type { TransactionCardMetaProps } from './TransactionCard.types';

function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function TransactionCardMeta({ className }: TransactionCardMetaProps) {
  const { transaction } = useTransactionCard();
  const paymentDisplay = transaction.meioPagamento
    ? getPaymentMethodDisplay(transaction.meioPagamento)
    : null;

  return (
    <div className={cn('flex flex-col flex-wrap gap-4 text-sm text-gray-600', className)}>
      {transaction.tags && transaction.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {transaction.tags.map((tag) => (
            <span key={tag} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-2">
        <div className="flex gap-1 items-center">
          <span className="font-medium">Data:</span>
          <span>{formatDate(transaction.data)}</span>
        </div>
        {paymentDisplay && (
          <div className="flex items-center gap-1.5">
            <span className={cn('text-base', paymentDisplay.color)}>{paymentDisplay.icon}</span>
            <span className={paymentDisplay.color}>{paymentDisplay.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
