import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import type { DialogRootProps } from './Dialog.types';

export function DialogRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnEscape = true,
  closeOnInteractOutside = true,
  modal = true,
  lazyMount = false,
  unmountOnExit = false,
}: DialogRootProps) {
  return (
    <ArkDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      closeOnEscape={closeOnEscape}
      closeOnInteractOutside={closeOnInteractOutside}
      modal={modal}
      lazyMount={lazyMount}
      unmountOnExit={unmountOnExit}
    >
      {children}
    </ArkDialog.Root>
  );
}
