import { DropdownItem } from './DropdownItem';
import { DropdownLabel } from './DropdownLabel';
import { DropdownMenu } from './DropdownMenu';
import { DropdownRoot } from './DropdownRoot';
import { DropdownSeparator } from './DropdownSeparator';
import { DropdownTrigger } from './DropdownTrigger';

export const Dropdown = Object.assign(DropdownRoot, {
  Trigger: DropdownTrigger,
  Menu: DropdownMenu,
  Item: DropdownItem,
  Separator: DropdownSeparator,
  Label: DropdownLabel,
});
