import type { Row } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import { cn } from '../../utils/cn';

type TableMobileCardProps<TData> = {
  row: Row<TData>;
  onRowClick?: (row: TData) => void;
};

export function TableMobileCard<TData>({ row, onRowClick }: TableMobileCardProps<TData>) {
  const cells = row.getVisibleCells();

  return (
    <div
      className={cn(
        'bg-white border border-gray-200 rounded-lg p-4 mb-3 shadow-sm',
        'hover:shadow-md transition-shadow',
        row.getIsSelected() && 'ring-2 ring-blue-500 bg-blue-50',
        onRowClick && 'cursor-pointer'
      )}
      onClick={() => onRowClick?.(row.original)}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onRowClick) {
          e.preventDefault();
          onRowClick(row.original);
        }
      }}
      role={onRowClick ? 'button' : undefined}
      tabIndex={onRowClick ? 0 : undefined}
    >
      <div className="space-y-2">
        {cells.map((cell) => {
          const columnHeader = cell.column.columnDef.header;
          const headerText = typeof columnHeader === 'string' ? columnHeader : cell.column.id;

          return (
            <div key={cell.id} className="flex justify-between items-start gap-4">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[100px]">
                {headerText}
              </span>
              <span className="text-sm text-gray-900 text-right flex-1">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
