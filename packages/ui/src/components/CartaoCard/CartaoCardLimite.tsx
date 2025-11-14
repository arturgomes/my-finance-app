// CartaoCardLimite - Displays limit and usage

import { formatCurrency } from '@my-billings/shared';
import { cn } from '../../utils/cn';
import { useCartaoCard } from './CartaoCard.context';
import type { CartaoCardLimiteProps, FaturaData } from './CartaoCard.types';

const renderDebitoLimite = (limite: number, className?: string) => (
  <div className={cn('space-y-1', className)}>
    <div className="flex justify-between text-sm">
      <span className="text-gray-600">Limite:</span>
      <span>{formatCurrency(limite)}</span>
    </div>
  </div>
);

const renderCreditoLimite = (limite: number, faturaData: FaturaData, className?: string) => (
  <div className={cn('space-y-1', className)}>
    <div className="flex justify-between text-sm">
      <span className="text-gray-600">Fatura Atual:</span>
      <span className="font-semibold">{formatCurrency(faturaData.faturaAtual)}</span>
    </div>
    <div className="flex justify-between text-sm">
      <span className="text-gray-600">Limite:</span>
      <span>{formatCurrency(limite)}</span>
    </div>
    <div className="flex justify-between text-sm">
      <span className="text-gray-600">Disponível:</span>
      <span className="text-green-600">{formatCurrency(faturaData.limiteDisponivel)}</span>
    </div>
    <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
      <div
        className={cn(
          'h-2 rounded-full',
          faturaData.percentualUso >= 80
            ? 'bg-red-500'
            : faturaData.percentualUso >= 50
              ? 'bg-orange-500'
              : 'bg-green-500'
        )}
        style={{ width: `${Math.min(faturaData.percentualUso, 100)}%` }}
      />
    </div>
    <p className="text-xs text-gray-500">{faturaData.percentualUso.toFixed(1)}% utilizado</p>
  </div>
);

export function CartaoCardLimite({ className }: CartaoCardLimiteProps) {
  const { cartao, faturaData } = useCartaoCard();

  const isCredito = cartao.tipo === 'credito' || cartao.tipo === 'credito_debito';

  if (cartao.limite === undefined || cartao.limite === null) {
    return null;
  }

  const limite = cartao.limite;

  if (cartao.tipo === 'debito') {
    return renderDebitoLimite(limite, className);
  }

  if (isCredito && faturaData) {
    return renderCreditoLimite(limite, faturaData, className);
  }

  return null;
}
