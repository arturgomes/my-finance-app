import { createColumnHelper } from '@tanstack/react-table';
import { useEffect, useRef } from 'react';

export function createSelectionColumn<TData>() {
  const columnHelper = createColumnHelper<TData>();

  return columnHelper.display({
    id: 'select',
    header: ({ table }) => {
      const checkboxRef = useRef<HTMLInputElement>(null);
      const isAllRowsSelected = table.getIsAllRowsSelected();
      const isSomeRowsSelected = table.getIsSomeRowsSelected();

      useEffect(() => {
        if (checkboxRef.current) {
          checkboxRef.current.indeterminate = isSomeRowsSelected && !isAllRowsSelected;
        }
      }, [isSomeRowsSelected, isAllRowsSelected]);

      return (
        <input
          ref={checkboxRef}
          type="checkbox"
          checked={isAllRowsSelected}
          onChange={table.getToggleAllRowsSelectedHandler()}
          className="rounded border-gray-300"
          aria-label="Select all rows"
        />
      );
    },
    cell: ({ row }) => (
      <input
        type="checkbox"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
        className="rounded border-gray-300"
        aria-label={`Select row ${row.id}`}
      />
    ),
  });
}

export { createColumnHelper };
