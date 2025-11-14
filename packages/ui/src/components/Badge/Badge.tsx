import { cn } from '../../utils/cn';

export type BadgeVariant = 'default' | 'success' | 'destructive' | 'secondary' | 'outline' | 'info';

export type BadgeProps = {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
};

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/80',
  success: 'bg-green-600 text-white hover:bg-green-700',
  destructive: 'bg-red-600 text-white hover:bg-red-700',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
  info: 'bg-blue-600 text-white hover:bg-blue-700',
};

export const Badge = ({ variant = 'default', className, children }: BadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
};
