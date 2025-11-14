import {
  type ButtonHTMLAttributes,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
} from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'default'
  | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
  secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',
  outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-blue-500',
  ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  default: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
  destructive: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

const iconSizeStyles: Record<ButtonSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

type ButtonContextValue = {
  size: ButtonSize;
  isLoading: boolean;
};

const ButtonContext = createContext<ButtonContextValue | null>(null);

function useButtonContext() {
  const context = useContext(ButtonContext);
  if (!context) {
    throw new Error('Button compound components must be used within a Button');
  }
  return context;
}

function ButtonRoot({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  className,
  children,
  disabled,
  ref,
  ...props
}: ButtonProps & { ref?: React.Ref<HTMLButtonElement> }) {
  return (
    <ButtonContext.Provider value={{ size, isLoading }}>
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-md font-medium transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-offset-2',
          'disabled:opacity-50 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {children}
      </button>
    </ButtonContext.Provider>
  );
}

ButtonRoot.displayName = 'Button';

type ButtonIconProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  position?: 'left' | 'right';
};

function ButtonIcon({
  children,
  position = 'left',
  className,
  ref,
  ...props
}: ButtonIconProps & { ref?: React.Ref<HTMLSpanElement> }) {
  const { size } = useButtonContext();

  return (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center',
        iconSizeStyles[size],
        position === 'left' ? 'mr-2' : 'ml-2',
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

ButtonIcon.displayName = 'Button.Icon';

type ButtonTextProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
};

function ButtonText({
  children,
  className,
  ref,
  ...props
}: ButtonTextProps & { ref?: React.Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} className={cn('inline-flex', className)} {...props}>
      {children}
    </span>
  );
}

ButtonText.displayName = 'Button.Text';

type ButtonSpinnerProps = HTMLAttributes<HTMLSpanElement>;

function ButtonSpinner({
  className,
  ref,
  ...props
}: ButtonSpinnerProps & { ref?: React.Ref<HTMLSpanElement> }) {
  const { size } = useButtonContext();

  return (
    <span
      ref={ref}
      className={cn(
        'inline-flex justify-center items-center mr-2',
        iconSizeStyles[size],
        className
      )}
      {...props}
    >
      <svg
        className="animate-spin"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <title>Loading spinner</title>
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </span>
  );
}

ButtonSpinner.displayName = 'Button.Spinner';

type ButtonGroupProps = HTMLAttributes<HTMLFieldSetElement> & {
  children: ReactNode;
};

function ButtonGroup({ children, className, ...props }: ButtonGroupProps) {
  return (
    <fieldset
      className={cn('inline-flex p-0 m-0 rounded-md border-0 shadow-sm', className)}
      {...props}
    >
      {children}
    </fieldset>
  );
}

ButtonGroup.displayName = 'Button.Group';

export const Button = Object.assign(ButtonRoot, {
  Icon: ButtonIcon,
  Text: ButtonText,
  Spinner: ButtonSpinner,
  Group: ButtonGroup,
});
