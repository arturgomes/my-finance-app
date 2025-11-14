import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { cn } from '../../utils/cn';
import type { DialogTitleProps } from './Dialog.types';

export function DialogTitle({ children, className }: DialogTitleProps) {
  return (
    <ArkDialog.Title className={cn('text-lg font-semibold text-gray-900', className)}>
      {children}
    </ArkDialog.Title>
  );
}
