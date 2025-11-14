// EmprestimoCardDetails - Displays loan details

import { formatCurrency } from '@my-billings/shared';
import { cn } from '../../utils/cn';
import { useEmprestimoCard } from './EmprestimoCard.context';
import type { EmprestimoCardDetailsProps } from './EmprestimoCard.types';

export function EmprestimoCardDetails({ className }: EmprestimoCardDetailsProps) {
  const { emprestimo } = useEmprestimoCard();

  const dataInicio = new Date(emprestimo.dataInicio).toLocaleDateString('pt-BR');
  const dataFim = new Date(emprestimo.dataFim).toLocaleDateString('pt-BR');

  return (
    <div className={cn('grid grid-cols-2 gap-4 md:grid-cols-4', className)}>
      <div>
        <p className="text-xs text-gray-500">Valor Total</p>
        <p className="font-semibold">{formatCurrency(emprestimo.valorTotal)}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Parcelas</p>
        <p className="font-semibold">
          {emprestimo.numeroParcelas}x de {formatCurrency(emprestimo.valorParcela)}
        </p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Taxa de Juros</p>
        <p className="font-semibold">{emprestimo.taxaJuros}% a.m.</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Período</p>
        <p className="text-sm">
          {dataInicio} - {dataFim}
        </p>
      </div>
    </div>
  );
}
