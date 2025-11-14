import { createToaster } from '@my-billings/ui';

export const toaster = createToaster({
  placement: 'top-end',
  duration: 4000,
  removeDelay: 200,
});

type ToastOptions = {
  title: string;
  description?: string;
  duration?: number;
};

export const useToast = () => {
  return {
    success: (options: ToastOptions) => {
      toaster.create({
        ...options,
        type: 'success',
      });
    },
    error: (options: ToastOptions) => {
      toaster.create({
        ...options,
        type: 'error',
      });
    },
    warning: (options: ToastOptions) => {
      toaster.create({
        ...options,
        type: 'warning',
      });
    },
    info: (options: ToastOptions) => {
      toaster.create({
        ...options,
        type: 'info',
      });
    },
    default: (options: ToastOptions) => {
      toaster.create({
        ...options,
        type: 'default',
      });
    },
  };
};
