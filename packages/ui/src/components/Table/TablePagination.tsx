import { Button } from '../Button/Button';
import { useTableContext } from './Table.context';
import type { TablePaginationProps } from './Table.types';

export function TablePagination({ pageSizeOptions = [10, 25, 50, 100] }: TablePaginationProps) {
  const { table } = useTableContext();

  return (
    <tr>
      <td colSpan={table.getAllColumns().length}>
        <div className="flex justify-between items-center px-4 py-3">
          <div className="flex gap-2 items-center">
            <span className="text-sm text-gray-700">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </span>

            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="px-2 py-1 text-sm rounded border border-gray-300"
              aria-label="Rows per page"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  Show {size}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Go to previous page"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Go to next page"
            >
              Next
            </Button>
          </div>
        </div>
      </td>
    </tr>
  );
}
