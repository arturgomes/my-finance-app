// CartaoCardRoot - Context Provider

import { useMemo } from 'react';
import { cn } from '../../utils/cn';
import { CartaoCardContext } from './CartaoCard.context';
import type { CartaoCardRootProps } from './CartaoCard.types';

export function CartaoCardRoot({ cartao, faturaData, children, className }: CartaoCardRootProps) {
  if (!cartao) {
    throw new Error('CartaoCard.Root requires a valid cartao');
  }

  const contextValue = useMemo(() => ({ cartao, faturaData }), [cartao, faturaData]);

  const shouldShowAlert = faturaData?.alertaLimite && cartao.tipo !== 'debito';

  return (
    <CartaoCardContext.Provider value={contextValue}>
      <div
        className={cn(
          'rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md',
          cartao.ativo ? 'border-gray-200' : 'border-gray-300 opacity-60',
          shouldShowAlert ? 'border-orange-500 bg-orange-50' : '',
          className
        )}
      >
        {children}
      </div>
    </CartaoCardContext.Provider>
  );
}
