import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  describe('Basic Rendering', () => {
    it('should render trigger button', () => {
      render(
        <Dialog.Root>
          <Dialog.Trigger>Open Dialog</Dialog.Trigger>
        </Dialog.Root>
      );

      expect(screen.getByText('Open Dialog')).toBeInTheDocument();
    });

    it('should render content when defaultOpen is true', () => {
      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Test Title</Dialog.Title>
              <Dialog.Description>Test Description</Dialog.Description>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      expect(screen.getByText('Test Title', { hidden: true })).toBeInTheDocument();
      expect(screen.getByText('Test Description', { hidden: true })).toBeInTheDocument();
    });
  });

  describe('Open/Close Behavior', () => {
    it('should open dialog when trigger is clicked', async () => {
      const user = userEvent.setup();

      render(
        <Dialog.Root lazyMount={false}>
          <Dialog.Trigger>Open Dialog</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Dialog Title</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      const title = screen.getByText('Dialog Title', { hidden: true });
      expect(title).not.toBeVisible();

      await user.click(screen.getByText('Open Dialog'));

      await waitFor(() => {
        expect(title).toBeVisible();
      });
    });

    it('should close dialog when close button is clicked after opening', async () => {
      const user = userEvent.setup();
      const handleOpenChange = vi.fn();

      render(
        <Dialog.Root lazyMount={false} onOpenChange={handleOpenChange}>
          <Dialog.Trigger>Open Dialog</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger />
              <Dialog.Title>Dialog Title</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      await user.click(screen.getByText('Open Dialog'));

      await waitFor(() => {
        expect(handleOpenChange).toHaveBeenCalledWith({ open: true });
      });

      const closeButton = screen.getByLabelText('Close dialog');
      await user.click(closeButton);

      await waitFor(() => {
        expect(handleOpenChange).toHaveBeenCalledWith({ open: false });
      });
    });

    it('should close dialog when ESC key is pressed after opening', async () => {
      const user = userEvent.setup();
      const handleOpenChange = vi.fn();

      render(
        <Dialog.Root lazyMount={false} onOpenChange={handleOpenChange}>
          <Dialog.Trigger>Open Dialog</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Dialog Title</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      await user.click(screen.getByText('Open Dialog'));

      await waitFor(() => {
        expect(handleOpenChange).toHaveBeenCalledWith({ open: true });
      });

      handleOpenChange.mockClear();

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(handleOpenChange).toHaveBeenCalledWith({ open: false });
      });
    });

    it('should not close on ESC when closeOnEscape is false', async () => {
      const user = userEvent.setup();
      const handleOpenChange = vi.fn();

      render(
        <Dialog.Root
          defaultOpen
          closeOnEscape={false}
          lazyMount={false}
          onOpenChange={handleOpenChange}
        >
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Dialog Title</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      await user.keyboard('{Escape}');

      expect(handleOpenChange).not.toHaveBeenCalled();
    });
  });

  describe('Controlled State', () => {
    it('should respect controlled open state', async () => {
      const INITIAL_OPEN = true;

      const { rerender } = render(
        <Dialog.Root open={INITIAL_OPEN} lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Controlled Dialog</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      const title = screen.getByText('Controlled Dialog');
      expect(title).toBeVisible();

      const UPDATED_OPEN = false;

      rerender(
        <Dialog.Root open={UPDATED_OPEN} lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Controlled Dialog</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      await waitFor(() => {
        expect(title).not.toBeVisible();
      });
    });

    it('should call onOpenChange when state changes', async () => {
      const user = userEvent.setup();
      const handleOpenChange = vi.fn();

      render(
        <Dialog.Root onOpenChange={handleOpenChange} lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger />
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      await user.click(screen.getByText('Open'));

      await waitFor(() => {
        expect(handleOpenChange).toHaveBeenCalledWith({ open: true });
      });
    });
  });

  describe('Accessibility', () => {
    it('should render with dialog role', async () => {
      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Accessible Dialog</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      await waitFor(() => {
        expect(screen.getByRole('dialog', { hidden: true })).toBeInTheDocument();
      });
    });

    it('should have accessible close button label', () => {
      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger />
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      expect(screen.getByLabelText('Close dialog')).toBeInTheDocument();
    });

    it('should support custom aria-label on close button', () => {
      const CUSTOM_LABEL = 'Dismiss modal';

      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger aria-label={CUSTOM_LABEL} />
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      expect(screen.getByLabelText(CUSTOM_LABEL)).toBeInTheDocument();
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className to Backdrop', () => {
      const CUSTOM_CLASS = 'custom-backdrop';

      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop className={CUSTOM_CLASS} />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      const backdrop = document.querySelector(`.${CUSTOM_CLASS}`);
      expect(backdrop).toBeInTheDocument();
    });

    it('should apply custom className to Content', () => {
      const CUSTOM_CLASS = 'custom-content';

      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content className={CUSTOM_CLASS}>
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      const content = screen.getByRole('dialog', { hidden: true });
      expect(content).toHaveClass(CUSTOM_CLASS);
    });

    it('should apply custom className to CloseTrigger', () => {
      const CUSTOM_CLASS = 'custom-close';

      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger className={CUSTOM_CLASS} />
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      const closeButton = screen.getByLabelText('Close dialog');
      expect(closeButton).toHaveClass(CUSTOM_CLASS);
    });
  });

  describe('Close Button Children', () => {
    it('should render custom close button children', () => {
      const CUSTOM_TEXT = 'Close Me';

      render(
        <Dialog.Root defaultOpen lazyMount={false}>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger>{CUSTOM_TEXT}</Dialog.CloseTrigger>
              <Dialog.Title>Test</Dialog.Title>
            </Dialog.Content>
          </Dialog.Positioner>
        </Dialog.Root>
      );

      expect(screen.getByText(CUSTOM_TEXT)).toBeInTheDocument();
    });
  });
});
