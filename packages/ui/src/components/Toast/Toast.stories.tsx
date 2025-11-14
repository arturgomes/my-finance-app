import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button';
import { createToaster, Toaster, type ToastVariant } from './Toast';

const meta: Meta<typeof Toaster> = {
  title: 'Components/Toast',
  component: Toaster,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof Toaster>;

const toaster = createToaster({
  placement: 'top-end',
  duration: 3000,
  removeDelay: 200,
});

const ToastDemo = ({ variant }: { variant: ToastVariant }) => {
  const showToast = () => {
    const titles: Record<ToastVariant, string> = {
      default: 'Notification',
      success: 'Success!',
      error: 'Error',
      warning: 'Warning',
      info: 'Information',
    };

    const descriptions: Record<ToastVariant, string> = {
      default: 'This is a default notification message.',
      success: 'Your action was completed successfully.',
      error: 'Something went wrong. Please try again.',
      warning: 'Please review your information before continuing.',
      info: 'Here is some useful information for you.',
    };

    toaster.create({
      title: titles[variant],
      description: descriptions[variant],
      type: variant,
    });
  };

  return (
    <div className="flex flex-col gap-4 items-center">
      <Button onClick={showToast}>Show {variant} toast</Button>
      <Toaster placement="top-end" />
    </div>
  );
};

export const Default: Story = {
  render: () => <ToastDemo variant="default" />,
};

export const Success: Story = {
  render: () => <ToastDemo variant="success" />,
};

export const Error: Story = {
  render: () => <ToastDemo variant="error" />,
};

export const Warning: Story = {
  render: () => <ToastDemo variant="warning" />,
};

export const Info: Story = {
  render: () => <ToastDemo variant="info" />,
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Button
        onClick={() =>
          toaster.create({
            title: 'Default Toast',
            description: 'This is a default notification.',
            type: 'default',
          })
        }
      >
        Default
      </Button>
      <Button
        onClick={() =>
          toaster.create({
            title: 'Success!',
            description: 'Operation completed successfully.',
            type: 'success',
          })
        }
      >
        Success
      </Button>
      <Button
        onClick={() =>
          toaster.create({
            title: 'Error',
            description: 'Something went wrong.',
            type: 'error',
          })
        }
      >
        Error
      </Button>
      <Button
        onClick={() =>
          toaster.create({
            title: 'Warning',
            description: 'Please check your input.',
            type: 'warning',
          })
        }
      >
        Warning
      </Button>
      <Button
        onClick={() =>
          toaster.create({
            title: 'Info',
            description: 'Here is some information.',
            type: 'info',
          })
        }
      >
        Info
      </Button>
      <Toaster placement="top-end" />
    </div>
  ),
};

export const WithoutDescription: Story = {
  render: () => (
    <div className="flex flex-col gap-4 items-center">
      <Button
        onClick={() =>
          toaster.create({
            title: 'Simple notification',
            type: 'default',
          })
        }
      >
        Show toast without description
      </Button>
      <Toaster placement="top-end" />
    </div>
  ),
};

export const LongDuration: Story = {
  render: () => (
    <div className="flex flex-col gap-4 items-center">
      <Button
        onClick={() =>
          toaster.create({
            title: 'Long duration toast',
            description: 'This toast will stay visible for 10 seconds.',
            type: 'info',
            duration: 10000,
          })
        }
      >
        Show 10s toast
      </Button>
      <Toaster placement="top-end" />
    </div>
  ),
};
