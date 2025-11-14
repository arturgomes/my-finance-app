import type { Meta, StoryObj } from '@storybook/react';
import { Eye, EyeOff, Lock, Mail, Search } from 'lucide-react';
import { useState } from 'react';
import { Input } from './Input';

const meta: Meta<typeof Input.Root> = {
  title: 'Components/Input',
  component: Input.Root,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof Input.Root>;

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Input.Label htmlFor="default">Email</Input.Label>
      <Input.Root>
        <Input.Field id="default" type="email" placeholder="Enter your email" />
      </Input.Root>
    </div>
  ),
};

export const WithLeftIcon: Story = {
  render: () => (
    <div className="w-80">
      <Input.Label htmlFor="email">Email Address</Input.Label>
      <Input.Root>
        <Input.Icon position="left">
          <Mail className="h-4 w-4" />
        </Input.Icon>
        <Input.Field id="email" type="email" placeholder="you@example.com" />
      </Input.Root>
    </div>
  ),
};

export const WithRightIcon: Story = {
  render: () => (
    <div className="w-80">
      <Input.Label htmlFor="search">Search</Input.Label>
      <Input.Root>
        <Input.Field id="search" type="text" placeholder="Search..." />
        <Input.Icon position="right">
          <Search className="h-4 w-4" />
        </Input.Icon>
      </Input.Root>
    </div>
  ),
};

export const WithClearButton: Story = {
  render: () => {
    const ClearExample = () => {
      const [value, setValue] = useState('Some text to clear');

      return (
        <div className="w-80">
          <Input.Label htmlFor="clearable">Username</Input.Label>
          <Input.Root>
            <Input.Field
              id="clearable"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter username"
            />
            {value && <Input.Clear onClear={() => setValue('')} />}
          </Input.Root>
        </div>
      );
    };

    return <ClearExample />;
  },
};

export const WithError: Story = {
  render: () => (
    <div className="w-80">
      <Input.Label htmlFor="error-input">Email</Input.Label>
      <Input.Root error>
        <Input.Icon position="left">
          <Mail className="h-4 w-4" />
        </Input.Icon>
        <Input.Field id="error-input" type="email" placeholder="you@example.com" />
      </Input.Root>
      <Input.Error>Please enter a valid email address</Input.Error>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <Input.Label htmlFor="disabled">Disabled Input</Input.Label>
      <Input.Root>
        <Input.Field id="disabled" type="text" placeholder="This is disabled" disabled />
      </Input.Root>
    </div>
  ),
};

export const PasswordWithToggle: Story = {
  render: () => {
    const PasswordExample = () => {
      const [showPassword, setShowPassword] = useState(false);

      return (
        <div className="w-80">
          <Input.Label htmlFor="password">Password</Input.Label>
          <Input.Root>
            <Input.Icon position="left">
              <Lock className="h-4 w-4" />
            </Input.Icon>
            <Input.Field
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="flex items-center text-gray-400 transition-colors hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </Input.Root>
        </div>
      );
    };

    return <PasswordExample />;
  },
};

export const SearchWithClear: Story = {
  render: () => {
    const SearchExample = () => {
      const [searchValue, setSearchValue] = useState('');

      return (
        <div className="w-80">
          <Input.Label htmlFor="search-input">Search</Input.Label>
          <Input.Root>
            <Input.Icon position="left">
              <Search className="h-4 w-4" />
            </Input.Icon>
            <Input.Field
              id="search-input"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search for anything..."
            />
            {searchValue && <Input.Clear onClear={() => setSearchValue('')} />}
          </Input.Root>
        </div>
      );
    };

    return <SearchExample />;
  },
};

export const FormExample: Story = {
  render: () => {
    const FormExample = () => {
      const [email, setEmail] = useState('');
      const [emailError, setEmailError] = useState('');

      const validateEmail = (value: string) => {
        if (!value) {
          setEmailError('Email is required');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          setEmailError('Please enter a valid email');
          return false;
        }
        setEmailError('');
        return true;
      };

      return (
        <div className="w-80 space-y-4">
          <div>
            <Input.Label htmlFor="form-email">Email Address</Input.Label>
            <Input.Root error={!!emailError}>
              <Input.Icon position="left">
                <Mail className="h-4 w-4" />
              </Input.Icon>
              <Input.Field
                id="form-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) validateEmail(e.target.value);
                }}
                onBlur={() => validateEmail(email)}
                placeholder="you@example.com"
              />
              {email && <Input.Clear onClear={() => setEmail('')} />}
            </Input.Root>
            {emailError && <Input.Error>{emailError}</Input.Error>}
          </div>
        </div>
      );
    };

    return <FormExample />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <div>
        <Input.Label>Small</Input.Label>
        <Input.Root className="py-1 text-sm">
          <Input.Field placeholder="Small input" className="text-sm" />
        </Input.Root>
      </div>

      <div>
        <Input.Label>Medium (Default)</Input.Label>
        <Input.Root>
          <Input.Field placeholder="Medium input" />
        </Input.Root>
      </div>

      <div>
        <Input.Label>Large</Input.Label>
        <Input.Root className="py-3">
          <Input.Field placeholder="Large input" className="text-base" />
        </Input.Root>
      </div>
    </div>
  ),
};
