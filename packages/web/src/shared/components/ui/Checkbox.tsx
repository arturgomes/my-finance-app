import type { InputHTMLAttributes } from 'react';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

type CheckboxProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            className={cn(
              'w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500',
              className
            )}
            {...props}
          />
          <label htmlFor={id} className="text-sm font-medium">
            {label}
          </label>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
