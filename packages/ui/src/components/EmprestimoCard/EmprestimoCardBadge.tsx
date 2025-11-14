// EmprestimoCardBadge - Status badge

import { cn } from '../../utils/cn';
import { useEmprestimoCard } from './EmprestimoCard.context';
import type { EmprestimoCardBadgeProps, StatusEmprestimo } from './EmprestimoCard.types';

const getStatusLabel = (status: StatusEmprestimo) => {
  const labels: Record<StatusEmprestimo, string> = {
    ativo: 'Ativo',
    quitado: 'Quitado',
    atrasado: 'Atrasado',
  };
  return labels[status];
};

const getStatusColor = (status: StatusEmprestimo) => {
  const colors: Record<StatusEmprestimo, string> = {
    ativo: 'bg-blue-100 text-blue-800',
    quitado: 'bg-green-100 text-green-800',
    atrasado: 'bg-red-100 text-red-800',
  };
  return colors[status];
};

export function EmprestimoCardBadge({ className }: EmprestimoCardBadgeProps) {
  const { emprestimo } = useEmprestimoCard();

  return (
    <span className={cn('rounded px-2 py-1 text-xs', getStatusColor(emprestimo.status), className)}>
      {getStatusLabel(emprestimo.status)}
    </span>
  );
}
