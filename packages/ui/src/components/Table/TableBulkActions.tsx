import { Button } from '../Button/Button';
import { useTableContext } from './Table.context';
import type { TableBulkActionsProps } from './Table.types';

export function TableBulkActions<TData>({ actions }: TableBulkActionsProps<TData>) {
  const { table } = useTableContext<TData>();
  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);

  if (selectedRows.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {actions.map((action) => (
        <Button
          key={action.label}
          variant={action.variant || 'secondary'}
          size="sm"
          onClick={() => action.onClick(selectedRows)}
        >
          {action.icon}
          {action.label}
        </Button>
      ))}
    </div>
  );
}
