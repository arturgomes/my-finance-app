// CartaoCard Context - Eliminates prop drilling

import { createContext, useContext } from 'react';
import type { CartaoCardContextValue } from './CartaoCard.types';

export const CartaoCardContext = createContext<CartaoCardContextValue | null>(null);

export function useCartaoCard(): CartaoCardContextValue {
  const context = useContext(CartaoCardContext);
  if (!context) {
    throw new Error('CartaoCard.* components must be used within CartaoCard.Root');
  }
  return context;
}
