import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

type DropdownLabelProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function DropdownLabel({ children, className, ...props }: DropdownLabelProps) {
  return (
    <div className={cn('px-4 py-2 text-sm font-medium text-gray-900', className)} {...props}>
      {children}
    </div>
  );
}

DropdownLabel.displayName = 'Dropdown.Label';
