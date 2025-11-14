// CartaoCardActions - Action buttons

import { cn } from '../../utils/cn';
import { useCartaoCard } from './CartaoCard.context';
import type { CartaoCardActionsProps } from './CartaoCard.types';

export function CartaoCardActions({
  onEdit,
  onDelete,
  isDeleting,
  className,
  children,
}: CartaoCardActionsProps) {
  const { cartao } = useCartaoCard();

  return (
    <div className={cn('flex gap-2', className)}>
      {children}
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(cartao._id)}
          className="px-3 py-1 text-sm font-medium text-white bg-blue-500 rounded hover:bg-blue-600"
        >
          Editar
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(cartao._id)}
          disabled={isDeleting}
          className="px-3 py-1 text-sm font-medium text-white bg-red-500 rounded hover:bg-red-600 disabled:opacity-50"
        >
          Deletar
        </button>
      )}
    </div>
  );
}
