import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { cn } from '../../utils/cn';
import type { DialogDescriptionProps } from './Dialog.types';

export function DialogDescription({ children, className }: DialogDescriptionProps) {
  return (
    <ArkDialog.Description className={cn('text-sm text-gray-600', className)}>
      {children}
    </ArkDialog.Description>
  );
}
