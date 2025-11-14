import { cn } from '../../utils/cn';
import type { TableFooterProps } from './Table.types';

export function TableFooter({ children, className }: TableFooterProps) {
  return <tfoot className={cn('border-t border-gray-200', className)}>{children}</tfoot>;
}
