import { useMemo } from 'react';
import { cn } from '../../utils';
import { CardContext } from './Card.context';
import type { CardRootProps } from './Card.types';

const variantClasses = {
  default: 'bg-white border border-gray-200 shadow-sm transition-shadow hover:shadow-md',
  bordered: 'bg-white border-2 border-gray-200',
  elevated: 'bg-white shadow-lg shadow-gray-200/50',
};

export function CardRoot({
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...props
}: CardRootProps) {
  const contextValue = useMemo(() => ({ variant, padding }), [variant, padding]);

  return (
    <CardContext.Provider value={contextValue}>
      <div className={cn('rounded-lg', variantClasses[variant], className)} {...props}>
        {children}
      </div>
    </CardContext.Provider>
  );
}
