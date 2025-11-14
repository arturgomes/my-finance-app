import { createContext, useContext } from 'react';
import type { TableContextValue } from './Table.types';

const TableContext = createContext<TableContextValue<unknown> | null>(null);

export function useTableContext<TData = unknown>(): TableContextValue<TData> {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('Table.* components must be used within Table.Root');
  }
  return context as TableContextValue<TData>;
}

export { TableContext };
