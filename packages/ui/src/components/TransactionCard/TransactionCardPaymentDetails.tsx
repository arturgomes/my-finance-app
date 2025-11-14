// TransactionCardPaymentDetails - Card number and account from context

import { cn } from '../../utils/cn';
import { useTransactionCard } from './TransactionCard.context';
import type { TransactionCardPaymentDetailsProps } from './TransactionCard.types';

export function TransactionCardPaymentDetails({ className }: TransactionCardPaymentDetailsProps) {
  const { transaction } = useTransactionCard();

  const hasDetails = transaction.cartao || transaction.conta;

  if (!hasDetails) {
    return null;
  }

  return (
    <div className={cn('flex flex-wrap gap-3 text-sm text-gray-600', className)}>
      {transaction.cartao && (
        <div className="flex gap-1 items-center">
          <span className="font-medium">Cartão:</span>
          <span>**** {transaction.cartao.ultimosDigitos}</span>
        </div>
      )}
      {transaction.conta && (
        <div className="flex gap-1 items-center">
          <span className="font-medium">Conta:</span>
          <span>{transaction.conta.nome}</span>
        </div>
      )}
    </div>
  );
}
