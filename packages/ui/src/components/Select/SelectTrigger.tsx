import { Select } from '@ark-ui/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SelectTriggerProps } from './Select.types';

export function SelectTrigger({ className, placeholder }: SelectTriggerProps) {
  return (
    <Select.Control
      className={cn(
        'flex items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm',
        'hover:border-gray-400',
        'focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
    >
      <Select.Trigger className="flex flex-1 items-center gap-2">
        <Select.ValueText placeholder={placeholder || 'Select an option'} />
      </Select.Trigger>
      <Select.Indicator>
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </Select.Indicator>
    </Select.Control>
  );
}
