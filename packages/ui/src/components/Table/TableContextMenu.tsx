import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

type TableContextMenuContextValue = {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  menuRef: React.RefObject<HTMLDivElement | null>;
};

const TableContextMenuContext = createContext<TableContextMenuContextValue | null>(null);

function useTableContextMenuContext() {
  const context = useContext(TableContextMenuContext);
  if (!context) {
    throw new Error(
      'TableContextMenu compound components must be used within TableContextMenu.Root'
    );
  }
  return context;
}

export type TableContextMenuProps = HTMLAttributes<HTMLDivElement> & {
  trigger: ReactNode;
  children: ReactNode;
};

export type TableContextMenuItemProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  icon?: ReactNode;
  variant?: 'default' | 'danger';
  disabled?: boolean;
};

export type TableContextMenuSeparatorProps = HTMLAttributes<HTMLDivElement>;

export function TableContextMenuRoot({
  trigger,
  children,
  className,
  ...props
}: TableContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        close();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, close]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, close]);

  const value: TableContextMenuContextValue = {
    isOpen,
    toggle,
    close,
    triggerRef,
    menuRef,
  };

  return (
    <TableContextMenuContext.Provider value={value}>
      <div className={cn('relative inline-block', className)} {...props}>
        {/* biome-ignore lint/a11y/useSemanticElements: trigger is user-provided content */}
        <div
          ref={triggerRef as React.RefObject<HTMLDivElement>}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggle();
            }
          }}
          role="button"
          tabIndex={0}
          aria-haspopup="menu"
          aria-expanded={isOpen}
        >
          {trigger}
        </div>

        {isOpen && (
          <div
            ref={menuRef}
            className={cn(
              'absolute right-0 z-50 mt-2 min-w-[180px] rounded-md border border-gray-200 bg-white p-1 shadow-lg',
              'animate-in fade-in-0 zoom-in-95'
            )}
            role="menu"
            aria-orientation="vertical"
          >
            {children}
          </div>
        )}
      </div>
    </TableContextMenuContext.Provider>
  );
}

export function TableContextMenuItem({
  children,
  icon,
  variant = 'default',
  disabled = false,
  onClick,
  className,
  ...props
}: TableContextMenuItemProps) {
  const { close } = useTableContextMenuContext();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) {
      onClick(e);
    }
    close();
  };

  const variantStyles = {
    default: 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
    danger: 'text-red-600 hover:bg-red-50 hover:text-red-700',
  };

  return (
    <button
      type="button"
      role="menuitem"
      onClick={handleClick}
      disabled={disabled}
      className={cn(
        'flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm transition-colors',
        'focus:outline-none focus:bg-gray-100',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
}

export function TableContextMenuSeparator({ className, ...props }: TableContextMenuSeparatorProps) {
  return <hr className={cn('my-1 h-px border-0 bg-gray-200', className)} {...props} />;
}

export const TableContextMenu = {
  Root: TableContextMenuRoot,
  Item: TableContextMenuItem,
  Separator: TableContextMenuSeparator,
};
