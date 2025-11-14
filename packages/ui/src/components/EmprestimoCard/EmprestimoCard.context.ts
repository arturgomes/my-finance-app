// EmprestimoCard Context - Eliminates prop drilling

import { createContext, useContext } from 'react';
import type { EmprestimoCardContextValue } from './EmprestimoCard.types';

export const EmprestimoCardContext = createContext<EmprestimoCardContextValue | null>(null);

export function useEmprestimoCard(): EmprestimoCardContextValue {
  const context = useContext(EmprestimoCardContext);
  if (!context) {
    throw new Error('EmprestimoCard.* components must be used within EmprestimoCard.Root');
  }
  return context;
}
