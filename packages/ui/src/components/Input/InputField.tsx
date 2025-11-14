import { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import type { InputFieldProps } from './Input.types';

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'flex-1 bg-transparent text-sm outline-none',
          'placeholder:text-gray-400',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
    );
  }
);

InputField.displayName = 'InputField';
