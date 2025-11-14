// CartaoCardFooter - Layout component

import { cn } from '../../utils/cn';
import type { CartaoCardFooterProps } from './CartaoCard.types';

export function CartaoCardFooter({ children, className }: CartaoCardFooterProps) {
  return <div className={cn('flex items-center justify-between', className)}>{children}</div>;
}
