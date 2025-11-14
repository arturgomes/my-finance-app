// CartaoCardTitle - Displays card name and number

import { cn } from '../../utils/cn';
import { useCartaoCard } from './CartaoCard.context';
import type { CartaoCardTitleProps } from './CartaoCard.types';

const getBandeiraLabel = (bandeira: string) => {
  const labels: Record<string, string> = {
    visa: 'Visa',
    mastercard: 'Mastercard',
    elo: 'Elo',
    amex: 'American Express',
    hipercard: 'Hipercard',
    outro: 'Outro',
  };
  return labels[bandeira] || bandeira;
};

export function CartaoCardTitle({ className }: CartaoCardTitleProps) {
  const { cartao } = useCartaoCard();

  return (
    <div className={cn('flex-1', className)}>
      <h3 className="text-lg font-semibold">{cartao.nome}</h3>
      <p className="text-sm text-gray-600">
        {getBandeiraLabel(cartao.bandeira)} •••• {cartao.ultimosDigitos}
      </p>
    </div>
  );
}
