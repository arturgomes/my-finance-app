import { cn } from '../../utils/cn';
import type { InputRootProps } from './Input.types';

export function InputRoot({ children, className, error }: InputRootProps) {
  return (
    <div
      className={cn(
        'relative flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2',
        'focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500',
        error && 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500',
        className
      )}
    >
      {children}
    </div>
  );
}
