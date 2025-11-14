// CartaoCardHeader - Layout component

import { cn } from '../../utils/cn';
import type { CartaoCardHeaderProps } from './CartaoCard.types';

export function CartaoCardHeader({ children, className }: CartaoCardHeaderProps) {
  return <div className={cn('mb-3 flex items-start justify-between', className)}>{children}</div>;
}
