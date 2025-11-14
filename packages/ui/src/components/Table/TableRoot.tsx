import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { TableContext } from './Table.context';
import type { TableRootProps } from './Table.types';

export function TableRoot<TData>({
  data,
  columns,
  enableSorting = false,
  enableFiltering = false,
  enableRowSelection = false,
  enableVirtualization = false,
  enablePagination = true,
  enableColumnResizing = false,
  enableMobileCards = true,
  mobileBreakpoint = '(max-width: 768px)',
  loading = false,
  error = null,
  pageSize = 25,
  serverSide,
  onRowClick,
  children,
}: TableRootProps<TData>) {
  const isServerSide = Boolean(serverSide);
  const isMobile = useMediaQuery(mobileBreakpoint) && enableMobileCards;

  const [sorting, setSorting] = useState<import('@tanstack/react-table').SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<
    import('@tanstack/react-table').ColumnFiltersState
  >([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [rowSelection, setRowSelection] = useState<
    import('@tanstack/react-table').RowSelectionState
  >({});
  const [columnSizing, setColumnSizing] = useState<
    import('@tanstack/react-table').ColumnSizingState
  >({});
  const [pagination, setPagination] = useState<import('@tanstack/react-table').PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  const table = useReactTable({
    data,
    columns,
    // Server-side mode: rowCount must be provided
    rowCount: serverSide?.rowCount,
    manualPagination: isServerSide,
    manualSorting: isServerSide,
    manualFiltering: isServerSide,
    columnResizeMode: enableColumnResizing ? 'onChange' : undefined,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
      columnSizing,
      pagination,
    },
    onColumnSizingChange: setColumnSizing,
    onGlobalFilterChange: (updater) => {
      setGlobalFilter(updater);
      if (serverSide?.onGlobalFilterChange) {
        const newState = typeof updater === 'function' ? updater(globalFilter) : updater;
        serverSide.onGlobalFilterChange(newState);
      }
    },
    onSortingChange: (updater) => {
      setSorting(updater);
      if (serverSide?.onSortingChange) {
        const newState = typeof updater === 'function' ? updater(sorting) : updater;
        serverSide.onSortingChange(newState);
      }
    },
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater);
      if (serverSide?.onColumnFiltersChange) {
        const newState = typeof updater === 'function' ? updater(columnFilters) : updater;
        serverSide.onColumnFiltersChange(newState);
      }
    },
    onRowSelectionChange: setRowSelection,
    onPaginationChange: (updater) => {
      setPagination(updater);
      if (serverSide?.onPaginationChange) {
        const newState = typeof updater === 'function' ? updater(pagination) : updater;
        serverSide.onPaginationChange(newState);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting && !isServerSide ? getSortedRowModel() : undefined,
    getFilteredRowModel: enableFiltering && !isServerSide ? getFilteredRowModel() : undefined,
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    enableRowSelection,
  });

  const contextValue = useMemo(
    () =>
      ({
        table,
        loading,
        error,
        enableVirtualization,
        enableColumnResizing,
        isMobile,
        onRowClick,
        serverSide: isServerSide,
      }) as const,
    [
      table,
      loading,
      error,
      enableVirtualization,
      enableColumnResizing,
      isMobile,
      onRowClick,
      isServerSide,
    ]
  );

  return (
    <TableContext.Provider value={contextValue as never}>
      <div className="w-full overflow-auto">
        <table className="w-full">{children}</table>
      </div>
    </TableContext.Provider>
  );
}
