import { cn } from '../../utils/cn';
import type { InputErrorProps } from './Input.types';

export function InputError({ children, className }: InputErrorProps) {
  return <p className={cn('mt-1 text-sm text-red-600', className)}>{children}</p>;
}
