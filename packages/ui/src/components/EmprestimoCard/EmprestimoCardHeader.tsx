// EmprestimoCardHeader - Layout component

import { cn } from '../../utils/cn';
import type { EmprestimoCardHeaderProps } from './EmprestimoCard.types';

export function EmprestimoCardHeader({ children, className }: EmprestimoCardHeaderProps) {
  return <div className={cn('mb-3 flex items-start justify-between', className)}>{children}</div>;
}
