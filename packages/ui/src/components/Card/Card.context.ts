import { createContext, useContext } from 'react';
import type { CardContextValue } from './Card.types';

export const CardContext = createContext<CardContextValue | null>(null);

export function useCardContext() {
  const context = useContext(CardContext);
  if (!context) {
    throw new Error('Card.* components must be used within Card.Root');
  }
  return context;
}
