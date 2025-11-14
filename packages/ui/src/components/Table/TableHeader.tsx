import type { Header } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import { useTableContext } from './Table.context';
import type { TableHeaderProps } from './Table.types';

function TableHeaderCell<TData>({
  header,
  enableColumnResizing,
}: {
  header: Header<TData, unknown>;
  enableColumnResizing?: boolean;
}) {
  const canSort = header.column.getCanSort();
  const isSorted = header.column.getIsSorted();
  const canResize = header.column.getCanResize();

  return (
    <th
      key={header.id}
      className={cn(
        'px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider relative',
        canSort && 'cursor-pointer select-none hover:bg-gray-100'
      )}
      onClick={header.column.getToggleSortingHandler()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && canSort) {
          header.column.getToggleSortingHandler()?.(e);
        }
      }}
      tabIndex={canSort ? 0 : undefined}
      role={canSort ? 'button' : undefined}
      aria-label={canSort ? `Sort by ${header.column.columnDef.header}` : undefined}
      aria-sort={isSorted ? (isSorted === 'asc' ? 'ascending' : 'descending') : undefined}
      style={{ width: header.getSize() }}
    >
      <div className="flex items-center gap-2">
        {flexRender(header.column.columnDef.header, header.getContext())}
        {isSorted && (
          <span className="text-gray-400" aria-hidden="true">
            {isSorted === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </div>

      {enableColumnResizing && canResize && (
        <div
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          className={cn(
            'absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none',
            'hover:bg-blue-500 hover:w-1.5',
            header.column.getIsResizing() && 'bg-blue-500 w-1.5'
          )}
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </th>
  );
}

export function TableHeader({ className }: TableHeaderProps) {
  const { table, enableColumnResizing } = useTableContext();

  return (
    <thead className={cn('bg-gray-50 border-b border-gray-200', className)}>
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHeaderCell
              key={header.id}
              header={header}
              enableColumnResizing={enableColumnResizing}
            />
          ))}
        </tr>
      ))}
    </thead>
  );
}
