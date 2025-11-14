import type {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Table as TanStackTable,
} from '@tanstack/react-table';
import type { ReactNode } from 'react';

export type ServerSideConfig = {
  rowCount: number;
  onPaginationChange?: (state: PaginationState) => void;
  onSortingChange?: (state: SortingState) => void;
  onGlobalFilterChange?: (filter: string) => void;
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
};

export type TableContextValue<TData> = {
  table: TanStackTable<TData>;
  loading?: boolean;
  error?: Error | null;
  enableVirtualization?: boolean;
  enableColumnResizing?: boolean;
  isMobile?: boolean;
  onRowClick?: (row: TData) => void;
  serverSide?: boolean;
};

export type TableRootProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData>[];
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enableRowSelection?: boolean;
  enableVirtualization?: boolean;
  enablePagination?: boolean;
  enableColumnResizing?: boolean;
  enableMobileCards?: boolean;
  mobileBreakpoint?: string;
  loading?: boolean;
  error?: Error | null;
  pageSize?: number;
  serverSide?: ServerSideConfig;
  onRowClick?: (row: TData) => void;
  children: ReactNode;
};

export type TableHeaderProps = {
  className?: string;
};

export type TableBodyProps = {
  emptyState?: ReactNode;
  loadingState?: ReactNode;
  className?: string;
  virtualized?: boolean;
  estimatedRowHeight?: number;
  maxHeight?: string;
  overscan?: number;
};

export type TableFooterProps = {
  children: ReactNode;
  className?: string;
};

export type TablePaginationProps = {
  pageSizeOptions?: number[];
};

export type TableLoadingProps = {
  rows?: number;
  columns?: number;
};

export type TableEmptyProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
};

export type BulkAction<TData> = {
  label: string;
  icon?: ReactNode;
  variant?: 'primary' | 'danger' | 'secondary';
  onClick: (selectedRows: TData[]) => void;
};

export type TableBulkActionsProps<TData> = {
  actions: BulkAction<TData>[];
};

export type TableSearchProps = {
  placeholder?: string;
  debounceMs?: number;
};

export type FilterOption = {
  columnId: string;
  label: string;
  options: { label: string; value: string }[];
};

export type TableFiltersProps = {
  filters: FilterOption[];
};

export type TableToolbarProps = {
  children: ReactNode;
  className?: string;
};

export type { ColumnDef, SortingState, ColumnFiltersState, RowSelectionState, PaginationState };
