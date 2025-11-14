import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { cn } from '../../utils/cn';
import type { DialogContentProps } from './Dialog.types';

export function DialogContent({ children, className }: DialogContentProps) {
  return (
    <ArkDialog.Content
      className={cn(
        'bg-white rounded-lg shadow-xl',
        'max-w-xl w-full max-h-[90vh] overflow-auto',
        'p-6',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
        className
      )}
    >
      {children}
    </ArkDialog.Content>
  );
}
