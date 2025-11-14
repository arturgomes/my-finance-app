import { cn } from '../../utils';
import { useCardContext } from './Card.context';
import type { CardContentProps } from './Card.types';

const paddingClasses = {
  none: '',
  sm: 'px-4 py-3',
  md: 'px-6 py-4',
  lg: 'px-8 py-6',
};

export function CardContent({ className, children, ...props }: CardContentProps) {
  const { padding } = useCardContext();

  return (
    <div className={cn(paddingClasses[padding], className)} {...props}>
      {children}
    </div>
  );
}
