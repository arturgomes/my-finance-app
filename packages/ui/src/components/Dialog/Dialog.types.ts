import type { ReactNode } from 'react';

export type DialogRootProps = {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  closeOnEscape?: boolean;
  closeOnInteractOutside?: boolean;
  modal?: boolean;
  lazyMount?: boolean;
  unmountOnExit?: boolean;
};

export type DialogTriggerProps = {
  children: ReactNode;
  asChild?: boolean;
  className?: string;
};

export type DialogBackdropProps = {
  className?: string;
};

export type DialogPositionerProps = {
  children: ReactNode;
  className?: string;
};

export type DialogContentProps = {
  children: ReactNode;
  className?: string;
};

export type DialogCloseTriggerProps = {
  children?: ReactNode;
  className?: string;
  'aria-label'?: string;
};

export type DialogTitleProps = {
  children: ReactNode;
  className?: string;
};

export type DialogDescriptionProps = {
  children: ReactNode;
  className?: string;
};
