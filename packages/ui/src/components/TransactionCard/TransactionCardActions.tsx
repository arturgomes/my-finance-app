// TransactionCardActions - Action buttons (only requires callbacks, reads transaction from context)

import { cn } from '../../utils/cn';
import { useTransactionCard } from './TransactionCard.context';
import type { TransactionCardActionsProps } from './TransactionCard.types';

export function TransactionCardActions({
  onEdit,
  onDelete,
  onEfetivar,
  onCancelar,
  className,
}: TransactionCardActionsProps) {
  const { transaction } = useTransactionCard();

  const isPendente = transaction.status === 'pendente';
  const isEfetivada = transaction.status === 'efetivada';

  return (
    <div className={cn('flex gap-2', className)}>
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(transaction.id)}
          className="rounded bg-blue-500 px-3 py-1 text-sm font-medium text-white hover:bg-blue-600"
        >
          Editar
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(transaction.id)}
          className="rounded bg-red-500 px-3 py-1 text-sm font-medium text-white hover:bg-red-600"
        >
          Excluir
        </button>
      )}
      {isPendente && onEfetivar && (
        <button
          type="button"
          onClick={() => onEfetivar(transaction.id)}
          className="rounded bg-green-500 px-3 py-1 text-sm font-medium text-white hover:bg-green-600"
        >
          Efetivar
        </button>
      )}
      {isEfetivada && onCancelar && (
        <button
          type="button"
          onClick={() => onCancelar(transaction.id)}
          className="rounded bg-yellow-500 px-3 py-1 text-sm font-medium text-white hover:bg-yellow-600"
        >
          Cancelar
        </button>
      )}
    </div>
  );
}
