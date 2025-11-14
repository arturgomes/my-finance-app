import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { DialogCloseTriggerProps } from './Dialog.types';

export function DialogCloseTrigger({
  children,
  className,
  'aria-label': ariaLabel = 'Close dialog',
}: DialogCloseTriggerProps) {
  return (
    <ArkDialog.CloseTrigger
      aria-label={ariaLabel}
      className={cn(
        'absolute top-4 right-4',
        'rounded-sm opacity-70 hover:opacity-100 transition-opacity',
        'focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2',
        'disabled:pointer-events-none',
        className
      )}
    >
      {children ?? <X className="h-4 w-4" />}
    </ArkDialog.CloseTrigger>
  );
}
