import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useDropdownContext } from './DropdownRoot';

type DropdownTriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  asChild?: boolean;
};

export function DropdownTrigger({ children, className = '', ...props }: DropdownTriggerProps) {
  const { toggle, triggerRef, isOpen } = useDropdownContext();

  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={toggle}
      aria-haspopup="true"
      aria-expanded={isOpen}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}

DropdownTrigger.displayName = 'Dropdown.Trigger';
