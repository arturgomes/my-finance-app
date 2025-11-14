// ProgressBar Context

import { createContext, useContext } from 'react';
import type { ProgressBarContextValue } from './ProgressBar.types';

const ProgressBarContext = createContext<ProgressBarContextValue | undefined>(undefined);

export const ProgressBarProvider = ProgressBarContext.Provider;

export function useProgressBar(): ProgressBarContextValue {
  const context = useContext(ProgressBarContext);
  if (!context) {
    throw new Error('useProgressBar must be used within ProgressBar.Root');
  }
  return context;
}
