import { cn } from '../../utils';
import { useCardContext } from './Card.context';
import type { CardFooterProps } from './Card.types';

const paddingClasses = {
  none: '',
  sm: 'px-4 py-3',
  md: 'px-6 py-4',
  lg: 'px-8 py-6',
};

export function CardFooter({ className, children, ...props }: CardFooterProps) {
  const { padding } = useCardContext();

  return (
    <div
      className={cn('border-t border-gray-200 bg-gray-50', paddingClasses[padding], className)}
      {...props}
    >
      {children}
    </div>
  );
}
