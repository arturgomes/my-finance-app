import { TableBody } from './TableBody';
import { TableBulkActions } from './TableBulkActions';
import { TableContextMenu } from './TableContextMenu';
import { TableEmpty } from './TableEmpty';
import { TableFooter } from './TableFooter';
import { TableHeader } from './TableHeader';
import { TableLoading } from './TableLoading';
import { TablePagination } from './TablePagination';
import { TableRoot } from './TableRoot';
import { TableSearch } from './TableSearch';
import { TableSelectedCount } from './TableSelectedCount';
import { TableToolbar } from './TableToolbar';

export const Table = {
  Root: TableRoot,
  Header: TableHeader,
  Body: TableBody,
  Footer: TableFooter,
  Pagination: TablePagination,
  Loading: TableLoading,
  Empty: TableEmpty,
  Toolbar: TableToolbar,
  Search: TableSearch,
  BulkActions: TableBulkActions,
  SelectedCount: TableSelectedCount,
  ContextMenu: TableContextMenu,
};
