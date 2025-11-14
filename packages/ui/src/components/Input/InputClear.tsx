import { X } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { InputClearProps } from './Input.types';

export function InputClear({ onClear, className }: InputClearProps) {
  return (
    <button
      type="button"
      onClick={onClear}
      className={cn(
        'flex items-center text-gray-400 transition-colors hover:text-gray-600',
        'focus:outline-none focus:text-gray-600',
        className
      )}
      aria-label="Clear input"
    >
      <X className="h-4 w-4" />
    </button>
  );
}
