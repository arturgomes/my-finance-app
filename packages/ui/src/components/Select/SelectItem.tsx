import { Select } from '@ark-ui/react';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SelectItemProps } from './Select.types';

export function SelectItem({ className, children, ...props }: SelectItemProps) {
  return (
    <Select.Item
      className={cn(
        'relative flex cursor-pointer items-center gap-2 px-3 py-2 text-sm outline-none',
        'hover:bg-gray-100',
        'data-[highlighted]:bg-gray-100',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className
      )}
      {...props}
    >
      <Select.ItemText>{children}</Select.ItemText>
      <Select.ItemIndicator className="ml-auto">
        <Check className="h-4 w-4 text-blue-600" />
      </Select.ItemIndicator>
    </Select.Item>
  );
}
