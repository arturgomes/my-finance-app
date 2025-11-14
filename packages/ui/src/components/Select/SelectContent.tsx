import { Select } from '@ark-ui/react';
import { cn } from '../../utils/cn';
import type { SelectContentProps } from './Select.types';

export function SelectContent({ children, className }: SelectContentProps) {
  return (
    <Select.Positioner>
      <Select.Content
        className={cn(
          'z-50 mt-1 max-h-60 overflow-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg',
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          className
        )}
      >
        {children}
      </Select.Content>
    </Select.Positioner>
  );
}
