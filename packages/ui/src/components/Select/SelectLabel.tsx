import { Select } from '@ark-ui/react';
import { cn } from '../../utils/cn';
import type { SelectLabelProps } from './Select.types';

export function SelectLabel({ children, className }: SelectLabelProps) {
  return (
    <Select.Label className={cn('mb-1 block text-sm font-medium text-gray-700', className)}>
      {children}
    </Select.Label>
  );
}
