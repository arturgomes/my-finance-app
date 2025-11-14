import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { cn } from '../../utils/cn';
import type { DialogBackdropProps } from './Dialog.types';

export function DialogBackdrop({ className }: DialogBackdropProps) {
  return (
    <ArkDialog.Backdrop
      className={cn(
        'fixed inset-0 bg-black/50 backdrop-blur-sm z-50',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        className
      )}
    />
  );
}
