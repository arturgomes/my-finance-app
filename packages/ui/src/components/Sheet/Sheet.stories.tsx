import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Sheet } from './Sheet';

const meta: Meta<typeof Sheet.Root> = {
  title: 'Components/Sheet',
  component: Sheet.Root,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof Sheet.Root>;

export const Default: Story = {
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Open Sheet
        </button>
      </Sheet.Trigger>

      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content>
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Sheet Title</Sheet.Title>
            <Sheet.Description>
              This is a sheet component built with Ark UI and Tailwind CSS.
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            <p className="text-sm text-gray-700">
              Sheet content goes here. You can add any content you want.
            </p>
            <p className="mt-4 text-sm text-gray-700">
              This is a flexible, composable component that follows the compound component pattern.
            </p>
          </Sheet.Body>

          <Sheet.Footer>
            <Sheet.Trigger asChild>
              <button
                type="button"
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
            </Sheet.Trigger>
            <button
              type="button"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Save changes
            </button>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
};

export const ControlledOpen: Story = {
  render: () => {
    const ControlledExample = () => {
      const [open, setOpen] = useState(false);

      return (
        <div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Open Controlled Sheet
          </button>

          <Sheet.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
            <Sheet.Portal>
              <Sheet.Overlay />
              <Sheet.Content>
                <Sheet.Close />
                <Sheet.Header>
                  <Sheet.Title>Controlled Sheet</Sheet.Title>
                  <Sheet.Description>This sheet is controlled via state.</Sheet.Description>
                </Sheet.Header>

                <Sheet.Body>
                  <p className="text-sm text-gray-700">
                    The open state is managed externally. Current state: {open ? 'Open' : 'Closed'}
                  </p>
                </Sheet.Body>

                <Sheet.Footer>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                  >
                    Close
                  </button>
                </Sheet.Footer>
              </Sheet.Content>
            </Sheet.Portal>
          </Sheet.Root>
        </div>
      );
    };

    return <ControlledExample />;
  },
};

export const WithForm: Story = {
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Edit Profile
        </button>
      </Sheet.Trigger>

      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content>
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Edit Profile</Sheet.Title>
            <Sheet.Description>
              Make changes to your profile here. Click save when you're done.
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            <form className="space-y-4">
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  defaultValue="John Doe"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  defaultValue="john@example.com"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="bio" className="mb-1 block text-sm font-medium text-gray-700">
                  Bio
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  defaultValue="I'm a software engineer who loves building things."
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </form>
          </Sheet.Body>

          <Sheet.Footer>
            <Sheet.Trigger asChild>
              <button
                type="button"
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
            </Sheet.Trigger>
            <button
              type="button"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Save changes
            </button>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
};

export const FromLeft: Story = {
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Open From Left
        </button>
      </Sheet.Trigger>

      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content side="left">
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Navigation</Sheet.Title>
            <Sheet.Description>A sheet that slides in from the left side.</Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            <nav className="space-y-2">
              <a href="#" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-100">
                Dashboard
              </a>
              <a href="#" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-100">
                Projects
              </a>
              <a href="#" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-100">
                Team
              </a>
              <a href="#" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-100">
                Settings
              </a>
            </nav>
          </Sheet.Body>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
};

export const FromTop: Story = {
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Open From Top
        </button>
      </Sheet.Trigger>

      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content side="top">
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Notification</Sheet.Title>
            <Sheet.Description>A sheet that slides in from the top.</Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            <p className="text-sm text-gray-700">
              This is a notification banner that appears from the top.
            </p>
          </Sheet.Body>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
};

export const FromBottom: Story = {
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Open From Bottom
        </button>
      </Sheet.Trigger>

      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content side="bottom">
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Action Sheet</Sheet.Title>
            <Sheet.Description>A sheet that slides in from the bottom.</Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            <div className="space-y-2">
              <button
                type="button"
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Option 1
              </button>
              <button
                type="button"
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Option 2
              </button>
              <button
                type="button"
                className="w-full rounded-md border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </Sheet.Body>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
};

export const CustomWidth: Story = {
  render: () => (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Open Wide Sheet
        </button>
      </Sheet.Trigger>

      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content className="sm:max-w-2xl">
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Wide Sheet</Sheet.Title>
            <Sheet.Description>This sheet has a custom width of max-w-2xl.</Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-md border border-gray-200 p-4">
                <h3 className="mb-2 font-medium">Column 1</h3>
                <p className="text-sm text-gray-600">Content for column 1</p>
              </div>
              <div className="rounded-md border border-gray-200 p-4">
                <h3 className="mb-2 font-medium">Column 2</h3>
                <p className="text-sm text-gray-600">Content for column 2</p>
              </div>
            </div>
          </Sheet.Body>

          <Sheet.Footer>
            <Sheet.Trigger asChild>
              <button
                type="button"
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Close
              </button>
            </Sheet.Trigger>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  ),
};

export const WithoutTrigger: Story = {
  render: () => {
    const WithoutTriggerExample = () => {
      const [open, setOpen] = useState(true);

      return (
        <div>
          <p className="mb-4 text-sm text-gray-600">
            Sheet is open by default (controlled without trigger button)
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Reopen Sheet
          </button>

          <Sheet.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
            <Sheet.Portal>
              <Sheet.Overlay />
              <Sheet.Content>
                <Sheet.Close />
                <Sheet.Header>
                  <Sheet.Title>Without Trigger</Sheet.Title>
                  <Sheet.Description>
                    This sheet opens programmatically without a trigger component.
                  </Sheet.Description>
                </Sheet.Header>

                <Sheet.Body>
                  <p className="text-sm text-gray-700">
                    Useful for opening sheets based on application logic or events.
                  </p>
                </Sheet.Body>

                <Sheet.Footer>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                  >
                    Close
                  </button>
                </Sheet.Footer>
              </Sheet.Content>
            </Sheet.Portal>
          </Sheet.Root>
        </div>
      );
    };

    return <WithoutTriggerExample />;
  },
};
