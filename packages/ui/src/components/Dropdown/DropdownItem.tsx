import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { useDropdownContext } from './DropdownRoot';

type DropdownItemProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: 'default' | 'danger';
  disabled?: boolean;
};

export function DropdownItem({
  children,
  className,
  variant = 'default',
  disabled = false,
  onClick,
  ...props
}: DropdownItemProps) {
  const { close } = useDropdownContext();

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
        'w-full text-left px-4 py-2 text-sm transition-colors',
        'focus:outline-none focus:bg-gray-100',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

DropdownItem.displayName = 'Dropdown.Item';
