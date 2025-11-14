import type { InputHTMLAttributes, ReactNode } from 'react';

export type InputRootProps = {
  children: ReactNode;
  className?: string;
  error?: boolean;
};

export type InputFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
  className?: string;
};

export type InputIconProps = {
  children: ReactNode;
  position: 'left' | 'right';
  className?: string;
};

export type InputClearProps = {
  onClear?: () => void;
  className?: string;
};

export type InputErrorProps = {
  children: ReactNode;
  className?: string;
};

export type InputLabelProps = {
  children: ReactNode;
  htmlFor?: string;
  className?: string;
};
