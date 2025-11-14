// CartaoCardInfo - Displays dates info

import { cn } from '../../utils/cn';
import { useCartaoCard } from './CartaoCard.context';
import type { CartaoCardInfoProps } from './CartaoCard.types';

export function CartaoCardInfo({ className }: CartaoCardInfoProps) {
  const { cartao } = useCartaoCard();

  const isCredito = cartao.tipo === 'credito' || cartao.tipo === 'credito_debito';
  const hasDates = cartao.diaFechamento && cartao.diaVencimento;

  if (!isCredito || !hasDates) {
    return null;
  }

  return (
    <p className={cn('text-sm text-gray-600', className)}>
      Fecha dia {cartao.diaFechamento} • Vence dia {cartao.diaVencimento}
    </p>
  );
}
