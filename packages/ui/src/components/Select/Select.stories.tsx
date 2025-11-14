import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Select } from './Select';

const meta: Meta<typeof Select.Root> = {
  title: 'Components/Select',
  component: Select.Root,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof Select.Root>;

const fruits = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Orange', value: 'orange' },
  { label: 'Mango', value: 'mango' },
  { label: 'Grape', value: 'grape' },
];

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Select.Root items={fruits}>
        <Select.Label>Choose a fruit</Select.Label>
        <Select.Trigger placeholder="Select a fruit" />
        <Select.Content>
          {fruits.map((fruit) => (
            <Select.Item key={fruit.value} item={fruit}>
              {fruit.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const ControlledExample = () => {
      const [value, setValue] = useState<string[]>([]);

      return (
        <div className="w-80 space-y-4">
          <Select.Root
            items={fruits}
            value={value}
            onValueChange={(details) => setValue(details.value)}
          >
            <Select.Label>Controlled Select</Select.Label>
            <Select.Trigger placeholder="Select a fruit" />
            <Select.Content>
              {fruits.map((fruit) => (
                <Select.Item key={fruit.value} item={fruit}>
                  {fruit.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
          <p className="text-sm text-gray-600">Selected: {value.join(', ') || 'None'}</p>
        </div>
      );
    };

    return <ControlledExample />;
  },
};

export const WithGroups: Story = {
  render: () => {
    const groupedItems = [
      { label: 'Apple', value: 'apple', group: 'Fruits' },
      { label: 'Banana', value: 'banana', group: 'Fruits' },
      { label: 'Orange', value: 'orange', group: 'Fruits' },
      { label: 'Carrot', value: 'carrot', group: 'Vegetables' },
      { label: 'Broccoli', value: 'broccoli', group: 'Vegetables' },
      { label: 'Spinach', value: 'spinach', group: 'Vegetables' },
    ];

    return (
      <div className="w-80">
        <Select.Root items={groupedItems}>
          <Select.Label>Choose food</Select.Label>
          <Select.Trigger placeholder="Select food" />
          <Select.Content>
            <Select.ItemGroup id="fruits">
              <Select.ItemGroupLabel htmlFor="fruits">Fruits</Select.ItemGroupLabel>
              {groupedItems
                .filter((item) => item.group === 'Fruits')
                .map((item) => (
                  <Select.Item key={item.value} item={item}>
                    {item.label}
                  </Select.Item>
                ))}
            </Select.ItemGroup>
            <Select.ItemGroup id="vegetables">
              <Select.ItemGroupLabel htmlFor="vegetables">Vegetables</Select.ItemGroupLabel>
              {groupedItems
                .filter((item) => item.group === 'Vegetables')
                .map((item) => (
                  <Select.Item key={item.value} item={item}>
                    {item.label}
                  </Select.Item>
                ))}
            </Select.ItemGroup>
          </Select.Content>
        </Select.Root>
      </div>
    );
  },
};

export const Countries: Story = {
  render: () => {
    const countries = [
      { label: 'United States', value: 'us' },
      { label: 'United Kingdom', value: 'uk' },
      { label: 'Canada', value: 'ca' },
      { label: 'Australia', value: 'au' },
      { label: 'Germany', value: 'de' },
      { label: 'France', value: 'fr' },
      { label: 'Japan', value: 'jp' },
      { label: 'Brazil', value: 'br' },
    ];

    return (
      <div className="w-80">
        <Select.Root items={countries}>
          <Select.Label>Country</Select.Label>
          <Select.Trigger placeholder="Select your country" />
          <Select.Content>
            {countries.map((country) => (
              <Select.Item key={country.value} item={country}>
                {country.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>
    );
  },
};

export const Multiple: Story = {
  render: () => {
    const MultipleExample = () => {
      const [value, setValue] = useState<string[]>([]);

      return (
        <div className="w-80 space-y-4">
          <Select.Root
            items={fruits}
            value={value}
            onValueChange={(details) => setValue(details.value)}
            multiple
          >
            <Select.Label>Select multiple fruits</Select.Label>
            <Select.Trigger placeholder="Select fruits" />
            <Select.Content>
              {fruits.map((fruit) => (
                <Select.Item key={fruit.value} item={fruit}>
                  {fruit.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
          <div className="flex flex-wrap gap-2">
            {value.map((v) => (
              <span key={v} className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                {fruits.find((f) => f.value === v)?.label}
              </span>
            ))}
          </div>
        </div>
      );
    };

    return <MultipleExample />;
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <Select.Root items={fruits} disabled>
        <Select.Label>Disabled Select</Select.Label>
        <Select.Trigger placeholder="Cannot select" />
        <Select.Content>
          {fruits.map((fruit) => (
            <Select.Item key={fruit.value} item={fruit}>
              {fruit.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </div>
  ),
};

export const DisabledItems: Story = {
  render: () => {
    const items = [
      { label: 'Apple', value: 'apple', disabled: false },
      { label: 'Banana', value: 'banana', disabled: true },
      { label: 'Orange', value: 'orange', disabled: false },
      { label: 'Mango', value: 'mango', disabled: true },
      { label: 'Grape', value: 'grape', disabled: false },
    ];

    return (
      <div className="w-80">
        <Select.Root items={items}>
          <Select.Label>Some items are disabled</Select.Label>
          <Select.Trigger placeholder="Select a fruit" />
          <Select.Content>
            {items.map((item) => (
              <Select.Item key={item.value} item={item} disabled={item.disabled}>
                {item.label}
                {item.disabled && <span className="ml-2 text-xs text-gray-400">(unavailable)</span>}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>
    );
  },
};

export const LongList: Story = {
  render: () => {
    const items = Array.from({ length: 50 }, (_, i) => ({
      label: `Option ${i + 1}`,
      value: `option-${i + 1}`,
    }));

    return (
      <div className="w-80">
        <Select.Root items={items}>
          <Select.Label>Long List (50 items)</Select.Label>
          <Select.Trigger placeholder="Select an option" />
          <Select.Content>
            {items.map((item) => (
              <Select.Item key={item.value} item={item}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>
    );
  },
};

export const WithDefaultValue: Story = {
  render: () => (
    <div className="w-80">
      <Select.Root items={fruits} defaultValue={['banana']}>
        <Select.Label>Fruit (with default)</Select.Label>
        <Select.Trigger placeholder="Select a fruit" />
        <Select.Content>
          {fruits.map((fruit) => (
            <Select.Item key={fruit.value} item={fruit}>
              {fruit.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </div>
  ),
};
