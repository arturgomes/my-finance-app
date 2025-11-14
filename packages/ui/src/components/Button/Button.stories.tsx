import type { Meta, StoryObj } from '@storybook/react';
import { Download, Plus, Send, Trash2 } from 'lucide-react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    fullWidth: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: 'Primary Button',
    variant: 'primary',
  },
};

export const Secondary: Story = {
  args: {
    children: 'Secondary Button',
    variant: 'secondary',
  },
};

export const Outline: Story = {
  args: {
    children: 'Outline Button',
    variant: 'outline',
  },
};

export const Ghost: Story = {
  args: {
    children: 'Ghost Button',
    variant: 'ghost',
  },
};

export const Danger: Story = {
  args: {
    children: 'Danger Button',
    variant: 'danger',
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <Button>
          <Button.Icon>
            <Plus />
          </Button.Icon>
          <Button.Text>Add Item</Button.Text>
        </Button>
        <Button variant="secondary">
          <Button.Icon>
            <Download />
          </Button.Icon>
          <Button.Text>Download</Button.Text>
        </Button>
      </div>
      <div className="flex gap-4">
        <Button variant="outline">
          <Button.Icon>
            <Send />
          </Button.Icon>
          <Button.Text>Send</Button.Text>
        </Button>
        <Button variant="danger">
          <Button.Icon>
            <Trash2 />
          </Button.Icon>
          <Button.Text>Delete</Button.Text>
        </Button>
      </div>
    </div>
  ),
};

export const IconOnly: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="sm" aria-label="Add">
        <Button.Icon>
          <Plus />
        </Button.Icon>
      </Button>
      <Button size="md" variant="outline" aria-label="Download">
        <Button.Icon>
          <Download />
        </Button.Icon>
      </Button>
      <Button size="lg" variant="ghost" aria-label="Send">
        <Button.Icon>
          <Send />
        </Button.Icon>
      </Button>
      <Button size="md" variant="danger" aria-label="Delete">
        <Button.Icon>
          <Trash2 />
        </Button.Icon>
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="flex gap-4">
      <Button disabled>Primary Disabled</Button>
      <Button variant="secondary" disabled>
        Secondary Disabled
      </Button>
      <Button variant="outline" disabled>
        Outline Disabled
      </Button>
    </div>
  ),
};

export const FullWidth: Story = {
  render: () => (
    <div className="w-96 space-y-4">
      <Button fullWidth>Full Width Primary</Button>
      <Button fullWidth variant="outline">
        Full Width Outline
      </Button>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div className="flex gap-4">
      <Button isLoading>
        <Button.Spinner />
        <Button.Text>Loading...</Button.Text>
      </Button>
      <Button variant="outline" isLoading>
        <Button.Spinner />
        <Button.Text>Processing...</Button.Text>
      </Button>
    </div>
  ),
};

export const ButtonGroup: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Button.Group>
        <Button className="rounded-r-none">Left</Button>
        <Button className="rounded-none border-l-0" variant="outline">
          Middle
        </Button>
        <Button className="rounded-l-none border-l-0" variant="outline">
          Right
        </Button>
      </Button.Group>

      <Button.Group>
        <Button size="sm" className="rounded-r-none">
          <Button.Icon>
            <Download />
          </Button.Icon>
        </Button>
        <Button size="sm" className="rounded-none border-l-0" variant="outline">
          <Button.Icon>
            <Send />
          </Button.Icon>
        </Button>
        <Button size="sm" className="rounded-l-none border-l-0" variant="outline">
          <Button.Icon>
            <Trash2 />
          </Button.Icon>
        </Button>
      </Button.Group>
    </div>
  ),
};
