// EmprestimoCardTitle - Displays loan title and notes

import { cn } from '../../utils/cn';
import { useEmprestimoCard } from './EmprestimoCard.context';
import type { EmprestimoCardTitleProps } from './EmprestimoCard.types';

export function EmprestimoCardTitle({ className }: EmprestimoCardTitleProps) {
  const { emprestimo } = useEmprestimoCard();

  return (
    <div className={cn('flex-1', className)}>
      <h3 className="text-lg font-semibold">{emprestimo.descricao}</h3>
      {emprestimo.observacoes && (
        <p className="mt-1 text-sm text-gray-600">{emprestimo.observacoes}</p>
      )}
    </div>
  );
}
