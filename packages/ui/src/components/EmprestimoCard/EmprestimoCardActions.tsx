// EmprestimoCardActions - Action buttons

import { cn } from '../../utils/cn';
import { useEmprestimoCard } from './EmprestimoCard.context';
import type { EmprestimoCardActionsProps } from './EmprestimoCard.types';

export function EmprestimoCardActions({
  onEdit,
  onDelete,
  onViewParcelas,
  isDeleting,
  className,
}: EmprestimoCardActionsProps) {
  const { emprestimo } = useEmprestimoCard();

  return (
    <div className={cn('flex gap-2', className)}>
      {onViewParcelas && (
        <button
          type="button"
          onClick={() => onViewParcelas(emprestimo._id)}
          className="rounded bg-purple-500 px-3 py-1 text-sm font-medium text-white hover:bg-purple-600"
        >
          Ver Parcelas
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(emprestimo._id)}
          className="rounded bg-blue-500 px-3 py-1 text-sm font-medium text-white hover:bg-blue-600"
        >
          Editar
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(emprestimo._id)}
          disabled={isDeleting}
          className="rounded bg-red-500 px-3 py-1 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
        >
          Deletar
        </button>
      )}
    </div>
  );
}
