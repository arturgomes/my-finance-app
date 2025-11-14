import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { cn } from '../../utils/cn';
import type { DialogPositionerProps } from './Dialog.types';

export function DialogPositioner({ children, className }: DialogPositionerProps) {
  return (
    <ArkDialog.Positioner
      className={cn('fixed inset-0 flex items-center justify-center z-50 p-4', className)}
    >
      {children}
    </ArkDialog.Positioner>
  );
}
