import { cn } from '../../utils/cn';
import type { InputIconProps } from './Input.types';

export function InputIcon({ children, position, className }: InputIconProps) {
  return (
    <div
      className={cn(
        'flex items-center text-gray-500',
        position === 'left' && 'order-first',
        position === 'right' && 'order-last',
        className
      )}
    >
      {children}
    </div>
  );
}
