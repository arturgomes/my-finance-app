// CartaoCardBadges - Status badges

import { cn } from '../../utils/cn';
import { useCartaoCard } from './CartaoCard.context';
import type { CartaoCardBadgesProps } from './CartaoCard.types';

const getTipoLabel = (tipo: string) => {
  const labels: Record<string, string> = {
    credito: 'Crédito',
    debito: 'Débito',
    credito_debito: 'Crédito e Débito',
  };
  return labels[tipo] || tipo;
};

export function CartaoCardBadges({ className }: CartaoCardBadgesProps) {
  const { cartao, faturaData } = useCartaoCard();

  return (
    <div className={cn('flex flex-col items-end gap-1', className)}>
      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
        {getTipoLabel(cartao.tipo)}
      </span>
      {!cartao.ativo && (
        <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
          Inativo
        </span>
      )}
      {faturaData?.alertaLimite && cartao.tipo !== 'debito' && (
        <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700">
          ⚠️ Limite
        </span>
      )}
    </div>
  );
}
