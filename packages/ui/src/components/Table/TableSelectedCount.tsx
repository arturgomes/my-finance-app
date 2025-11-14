import { useTableContext } from './Table.context';

export function TableSelectedCount() {
  const { table } = useTableContext();
  const selectedCount = table.getSelectedRowModel().rows.length;
  const totalCount = table.getRowModel().rows.length;

  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="text-sm text-gray-700">
      {selectedCount} of {totalCount} selected
    </div>
  );
}
