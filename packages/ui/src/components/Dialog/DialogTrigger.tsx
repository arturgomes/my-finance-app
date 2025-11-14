import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import type { DialogTriggerProps } from './Dialog.types';

export function DialogTrigger({ children, asChild, className }: DialogTriggerProps) {
  return (
    <ArkDialog.Trigger asChild={asChild} className={className}>
      {children}
    </ArkDialog.Trigger>
  );
}
