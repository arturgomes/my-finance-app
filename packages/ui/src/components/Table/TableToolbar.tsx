import { cn } from '../../utils/cn';
import type { TableToolbarProps } from './Table.types';

export function TableToolbar({ children, className }: TableToolbarProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between p-4 bg-white border-b border-gray-200',
        className
      )}
    >
      {children}
    </div>
  );
}
