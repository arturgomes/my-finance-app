import { useEffect, useState } from 'react';
import { Input } from '../Input/Input';
import { useTableContext } from './Table.context';
import type { TableSearchProps } from './Table.types';

export function TableSearch({ placeholder = 'Search...', debounceMs = 300 }: TableSearchProps) {
  const { table } = useTableContext();
  const [value, setValue] = useState(table.getState().globalFilter ?? '');

  useEffect(() => {
    const timeout = setTimeout(() => {
      table.setGlobalFilter(value);
    }, debounceMs);

    return () => clearTimeout(timeout);
  }, [value, table, debounceMs]);

  return (
    <Input.Root>
      <Input.Field
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
      />
    </Input.Root>
  );
}
