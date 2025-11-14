import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';

const meta: Meta<typeof Card.Root> = {
  title: 'Components/Card',
  component: Card.Root,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'bordered', 'elevated'],
      description: 'Visual variant of the card',
    },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
      description: 'Padding size for card sections',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Card.Root>;

export const Default: Story = {
  render: () => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Card Title</Card.Title>
        <Card.Description>Card Description</Card.Description>
      </Card.Header>
      <Card.Content>
        <p>This is the card content area. You can put any content here.</p>
      </Card.Content>
      <Card.Footer>
        <button type="button" className="px-4 py-2 bg-blue-500 text-white rounded">
          Action
        </button>
      </Card.Footer>
    </Card.Root>
  ),
};

export const WithVariants: Story = {
  render: () => (
    <div className="space-y-4">
      <Card.Root variant="default">
        <Card.Header>
          <Card.Title>Default Variant</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>This card uses the default variant with shadow.</p>
        </Card.Content>
      </Card.Root>

      <Card.Root variant="bordered">
        <Card.Header>
          <Card.Title>Bordered Variant</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>This card uses the bordered variant.</p>
        </Card.Content>
      </Card.Root>

      <Card.Root variant="elevated">
        <Card.Header>
          <Card.Title>Elevated Variant</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>This card uses the elevated variant with enhanced shadow.</p>
        </Card.Content>
      </Card.Root>
    </div>
  ),
};

export const WithPaddingSizes: Story = {
  render: () => (
    <div className="space-y-4">
      <Card.Root padding="none">
        <Card.Header>
          <Card.Title>No Padding</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>Content with no padding.</p>
        </Card.Content>
      </Card.Root>

      <Card.Root padding="sm">
        <Card.Header>
          <Card.Title>Small Padding</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>Content with small padding.</p>
        </Card.Content>
      </Card.Root>

      <Card.Root padding="md">
        <Card.Header>
          <Card.Title>Medium Padding (Default)</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>Content with medium padding.</p>
        </Card.Content>
      </Card.Root>

      <Card.Root padding="lg">
        <Card.Header>
          <Card.Title>Large Padding</Card.Title>
        </Card.Header>
        <Card.Content>
          <p>Content with large padding.</p>
        </Card.Content>
      </Card.Root>
    </div>
  ),
};

export const WithoutHeader: Story = {
  render: () => (
    <Card.Root>
      <Card.Content>
        <p>This card has no header, only content.</p>
      </Card.Content>
    </Card.Root>
  ),
};

export const WithoutFooter: Story = {
  render: () => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Card without Footer</Card.Title>
      </Card.Header>
      <Card.Content>
        <p>This card has no footer section.</p>
      </Card.Content>
    </Card.Root>
  ),
};

export const Minimal: Story = {
  render: () => (
    <Card.Root>
      <Card.Content>
        <p>A minimal card with just content.</p>
      </Card.Content>
    </Card.Root>
  ),
};

export const Nested: Story = {
  render: () => (
    <Card.Root variant="elevated">
      <Card.Header>
        <Card.Title>Parent Card</Card.Title>
        <Card.Description>This card contains a nested card</Card.Description>
      </Card.Header>
      <Card.Content>
        <p className="mb-4">Some content before the nested card.</p>
        <Card.Root variant="bordered" padding="sm">
          <Card.Header>
            <Card.Title>Nested Card</Card.Title>
          </Card.Header>
          <Card.Content>
            <p>This is a card inside another card with its own context.</p>
          </Card.Content>
        </Card.Root>
      </Card.Content>
    </Card.Root>
  ),
};

export const FlexibleComposition: Story = {
  render: () => (
    <Card.Root variant="bordered">
      <Card.Content>
        <Card.Title>Title inside Content</Card.Title>
        <Card.Description>
          The compound component pattern allows flexible composition.
        </Card.Description>
        <p className="mt-4">
          You can place components in any order that makes sense for your use case.
        </p>
      </Card.Content>
      <Card.Footer>
        <div className="flex justify-between">
          <button type="button" className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button type="button" className="px-4 py-2 bg-blue-500 text-white rounded">
            Save
          </button>
        </div>
      </Card.Footer>
    </Card.Root>
  ),
};
