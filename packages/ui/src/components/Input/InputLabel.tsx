import { cn } from '../../utils/cn';
import type { InputLabelProps } from './Input.types';

export function InputLabel({ children, htmlFor, className }: InputLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('mb-1 block text-sm font-medium text-gray-700', className)}
    >
      {children}
    </label>
  );
}
