import { Button } from '@my-billings/ui';
import { Menu } from 'lucide-react';
import { ProfileDropdown } from './ProfileDropdown';

type HeaderProps = {
  onMenuClick: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        <HeaderLeft onMenuClick={onMenuClick} />
        <HeaderRight />
      </div>
    </header>
  );
}

function HeaderLeft({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <div className="flex items-center gap-4">
      <MenuButton onClick={onMenuClick} />
      <AppTitle />
    </div>
  );
}

function MenuButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      onClick={onClick}
      variant="ghost"
      size="md"
      className="lg:hidden"
      aria-label="Abrir menu"
    >
      <Button.Icon>
        <Menu />
      </Button.Icon>
    </Button>
  );
}

function AppTitle() {
  return <h1 className="text-xl font-bold text-gray-900">My Billings</h1>;
}

function HeaderRight() {
  return (
    <div className="flex items-center gap-4">
      <ProfileDropdown />
    </div>
  );
}
