// BudgetCardAmounts - Displays gasto, limite, and saldo with formatting

import { cn } from '../../utils/cn';
import { useBudgetCard } from './BudgetCard.context';
import type { BudgetCardAmountsProps } from './BudgetCard.types';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function BudgetCardAmounts({ className }: BudgetCardAmountsProps) {
  const { budget, saldo } = useBudgetCard();

  const saldoColor = saldo >= 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className={cn('grid grid-cols-3 gap-3 text-sm', className)}>
      <div>
        <p className="text-gray-600">Gasto</p>
        <p className="font-semibold text-gray-900">{formatCurrency(budget.gasto)}</p>
      </div>
      <div>
        <p className="text-gray-600">Limite</p>
        <p className="font-semibold text-gray-900">{formatCurrency(budget.limite)}</p>
      </div>
      <div>
        <p className="text-gray-600">Saldo</p>
        <p className={cn('font-semibold', saldoColor)}>{formatCurrency(Math.abs(saldo))}</p>
      </div>
    </div>
  );
}
