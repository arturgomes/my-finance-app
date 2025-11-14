// EmprestimoCardFooter - Layout component

import { cn } from '../../utils/cn';
import type { EmprestimoCardFooterProps } from './EmprestimoCard.types';

export function EmprestimoCardFooter({ children, className }: EmprestimoCardFooterProps) {
  return <div className={cn('flex items-center justify-between', className)}>{children}</div>;
}
