import type { Select } from '@ark-ui/react';
import type { ReactNode } from 'react';

export type SelectRootProps<T extends Select.CollectionItem = Select.CollectionItem> = Omit<
  Select.RootProps<T>,
  'collection'
> & {
  items: T[];
};

export type SelectTriggerProps = {
  className?: string;
  placeholder?: string;
};

export type SelectContentProps = {
  children: ReactNode;
  className?: string;
};

export type SelectItemProps = Select.ItemProps & {
  className?: string;
};

export type SelectItemGroupProps = Select.ItemGroupProps & {
  className?: string;
};

export type SelectItemGroupLabelProps = Select.ItemGroupLabelProps & {
  className?: string;
};

export type SelectLabelProps = {
  children: ReactNode;
  className?: string;
};

export type SelectValueTextProps = {
  placeholder?: string;
  className?: string;
};
