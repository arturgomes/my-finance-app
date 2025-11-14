// EmprestimoCardBody - Layout component

import { cn } from '../../utils/cn';
import type { EmprestimoCardBodyProps } from './EmprestimoCard.types';

export function EmprestimoCardBody({ children, className }: EmprestimoCardBodyProps) {
  return <div className={cn('mb-3', className)}>{children}</div>;
}
