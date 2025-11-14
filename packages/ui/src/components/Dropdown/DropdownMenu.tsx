import type { HTMLAttributes, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import { useDropdownContext } from './DropdownRoot';

type DropdownMenuProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  align?: 'left' | 'right';
};

export function DropdownMenu({
  children,
  className,
  align = 'right',
  ...props
}: DropdownMenuProps) {
  const { isOpen, menuRef, triggerRef } = useDropdownContext();

  if (!isOpen) {
    return null;
  }

  const triggerElement = triggerRef.current;
  if (!triggerElement) {
    return null;
  }

  const rect = triggerElement.getBoundingClientRect();
  const alignmentStyles =
    align === 'right'
      ? { right: `${window.innerWidth - rect.right}px` }
      : { left: `${rect.left}px` };

  const menu = (
    <div
      ref={menuRef}
      role="menu"
      style={{
        position: 'fixed',
        top: `${rect.bottom + 8}px`,
        ...alignmentStyles,
        zIndex: 50,
      }}
      className={cn(
        'min-w-[200px] bg-white rounded-lg shadow-lg border border-gray-200',
        'py-1 animate-in fade-in slide-in-from-top-2 duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );

  return createPortal(menu, document.body);
}

DropdownMenu.displayName = 'Dropdown.Menu';
