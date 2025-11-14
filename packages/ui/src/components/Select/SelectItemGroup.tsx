import { Select } from '@ark-ui/react';
import { cn } from '../../utils/cn';
import type { SelectItemGroupProps } from './Select.types';

export function SelectItemGroup({ className, children, ...props }: SelectItemGroupProps) {
  return (
    <Select.ItemGroup className={cn('py-1', className)} {...props}>
      {children}
    </Select.ItemGroup>
  );
}
