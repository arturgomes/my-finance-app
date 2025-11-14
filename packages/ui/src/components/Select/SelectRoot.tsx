import { createListCollection, Select } from '@ark-ui/react';
import { useMemo } from 'react';
import type { SelectRootProps } from './Select.types';

export function SelectRoot<T extends Select.CollectionItem = Select.CollectionItem>(
  props: SelectRootProps<T>
) {
  const { items, ...rest } = props;

  const collection = useMemo(() => createListCollection({ items }), [items]);

  return <Select.Root collection={collection} positioning={{ sameWidth: true }} {...rest} />;
}
