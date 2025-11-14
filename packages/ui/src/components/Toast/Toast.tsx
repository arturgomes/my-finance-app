import type { CreateToasterReturn } from '@ark-ui/react/toast';
import { Toaster as ArkToaster, createToaster, Toast } from '@ark-ui/react/toast';
import type { Options } from '@zag-js/toast';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info';

export type ToastProps = {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
};

const variantStyles: Record<ToastVariant, { root: string; icon?: string }> = {
  default: {
    root: 'bg-gray-900 text-white border-gray-800',
  },
  success: {
    root: 'bg-green-600 text-white border-green-700',
    icon: '✓',
  },
  error: {
    root: 'bg-red-600 text-white border-red-700',
    icon: '✕',
  },
  warning: {
    root: 'bg-yellow-500 text-gray-900 border-yellow-600',
    icon: '⚠',
  },
  info: {
    root: 'bg-blue-600 text-white border-blue-700',
    icon: 'ℹ',
  },
};

type ToastItemProps = {
  toast: Options<ReactNode>;
};

export const ToastItem = ({ toast }: ToastItemProps) => {
  const variant = (toast.type as ToastVariant) || 'default';
  const styles = variantStyles[variant];

  return (
    <Toast.Root
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg shadow-lg border min-w-[320px] max-w-md',
        'data-[state=open]:animate-in data-[state=open]:slide-in-from-top-full',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-80',
        styles.root
      )}
    >
      {styles.icon && <div className="flex-shrink-0 text-xl font-bold">{styles.icon}</div>}

      <div className="flex-1 min-w-0">
        <Toast.Title className="font-semibold text-sm mb-1">{toast.title as string}</Toast.Title>
        {toast.description && (
          <Toast.Description className="text-sm opacity-90">
            {toast.description as string}
          </Toast.Description>
        )}
      </div>

      <Toast.CloseTrigger className="flex-shrink-0 hover:opacity-70 transition-opacity">
        <X className="h-4 w-4" />
      </Toast.CloseTrigger>
    </Toast.Root>
  );
};

type ToasterProps = {
  toaster: CreateToasterReturn;
};

export const Toaster = ({ toaster }: ToasterProps) => {
  return <ArkToaster toaster={toaster}>{(toast) => <ToastItem toast={toast} />}</ArkToaster>;
};

export { createToaster };
