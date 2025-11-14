import type { PlanUsage } from '@my-billings/shared';
import { Button, type ButtonProps } from '@my-billings/ui';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigation } from '../../core/navigation';

type LimitGuardedButtonProps = ButtonProps & {
  resource: keyof PlanUsage;
  children: ReactNode;
  onLimitReached?: (message: string) => void;
};

export function LimitGuardedButton({
  resource,
  children,
  onClick,
  onLimitReached,
  ...buttonProps
}: LimitGuardedButtonProps) {
  const { checkLimit } = useNavigation();
  const [limitMessage, setLimitMessage] = useState<string | null>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const limitCheck = checkLimit(resource);

    if (!limitCheck.canAdd) {
      setLimitMessage(limitCheck.message || 'Limite atingido');
      if (onLimitReached) {
        onLimitReached(limitCheck.message || 'Limite atingido');
      }
      return;
    }

    setLimitMessage(null);
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <>
      <Button {...buttonProps} onClick={handleClick}>
        {children}
      </Button>
      {limitMessage && (
        <div className="fixed bottom-4 right-4 max-w-md p-4 bg-amber-50 border border-amber-200 rounded-lg shadow-lg z-50">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-amber-600"
                fill="currentColor"
                viewBox="0 0 20 20"
                role="img"
                aria-label="Warning icon"
              >
                <title>Warning</title>
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-amber-800">Limite Atingido</h3>
              <p className="mt-1 text-sm text-amber-700">{limitMessage}</p>
              <button
                type="button"
                onClick={() => setLimitMessage(null)}
                className="mt-2 text-sm font-medium text-amber-800 hover:text-amber-900"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
