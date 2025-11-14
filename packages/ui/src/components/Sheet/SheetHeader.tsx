import { cn } from '../../utils/cn';
import type { SheetHeaderProps } from './Sheet.types';

export function SheetHeader({ children, className }: SheetHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col space-y-2 border-b border-gray-200 px-6 py-4 text-center sm:text-left',
        className
      )}
    >
      {children}
    </div>
  );
}
