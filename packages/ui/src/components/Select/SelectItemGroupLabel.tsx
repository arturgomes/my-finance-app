import { Select } from '@ark-ui/react';
import { cn } from '../../utils/cn';
import type { SelectItemGroupLabelProps } from './Select.types';

export function SelectItemGroupLabel({ className, children, ...props }: SelectItemGroupLabelProps) {
  return (
    <Select.ItemGroupLabel
      className={cn('px-3 py-1.5 text-xs font-semibold text-gray-500', className)}
      {...props}
    >
      {children}
    </Select.ItemGroupLabel>
  );
}
