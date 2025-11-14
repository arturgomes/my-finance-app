import { flexRender } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { cn } from '../../utils/cn';
import { useTableContext } from './Table.context';
import type { TableBodyProps } from './Table.types';

export function TableBodyVirtualized({ emptyState, loadingState, className }: TableBodyProps) {
  const { table, loading } = useTableContext();
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const rows = table.getRowModel().rows;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 53, // Estimated row height in pixels
    overscan: 10, // Number of items to render outside of the visible area
  });

  if (loading) {
    return <tbody className={className}>{loadingState}</tbody>;
  }

  if (rows.length === 0) {
    return (
      <tbody className={className}>
        <tr>
          <td colSpan={table.getAllColumns().length} className="text-center py-12">
            {emptyState || <p className="text-gray-500">No data found</p>}
          </td>
        </tr>
      </tbody>
    );
  }

  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  const paddingTop = virtualRows.length > 0 ? virtualRows[0]?.start || 0 : 0;
  const paddingBottom =
    virtualRows.length > 0 ? totalSize - (virtualRows[virtualRows.length - 1]?.end || 0) : 0;

  return (
    <div
      ref={tableContainerRef}
      className="overflow-auto max-h-[600px]"
      style={{ contain: 'strict' }}
    >
      <table className="w-full">
        <tbody className={cn('bg-white divide-y divide-gray-200', className)}>
          {paddingTop > 0 && (
            <tr>
              <td style={{ height: `${paddingTop}px` }} />
            </tr>
          )}
          {virtualRows.map((virtualRow) => {
            const row = rows[virtualRow.index];
            return (
              <tr
                key={row.id}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                className={cn(
                  'hover:bg-gray-50 transition-colors',
                  row.getIsSelected() && 'bg-blue-50'
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 text-sm text-gray-900">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
          {paddingBottom > 0 && (
            <tr>
              <td style={{ height: `${paddingBottom}px` }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
