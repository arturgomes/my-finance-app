import { cn } from '../../utils';
import { useCardContext } from './Card.context';
import type { CardHeaderProps } from './Card.types';

const paddingClasses = {
  none: '',
  sm: 'px-4 py-3',
  md: 'px-6 py-4',
  lg: 'px-8 py-6',
};

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  const { padding } = useCardContext();

  return (
    <div className={cn('border-b border-gray-200', paddingClasses[padding], className)} {...props}>
      {children}
    </div>
  );
}
