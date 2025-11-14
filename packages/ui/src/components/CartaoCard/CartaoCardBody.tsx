// CartaoCardBody - Layout component

import { cn } from '../../utils/cn';
import type { CartaoCardBodyProps } from './CartaoCard.types';

export function CartaoCardBody({ children, className }: CartaoCardBodyProps) {
  return <div className={cn('mb-3 space-y-2', className)}>{children}</div>;
}
