import type { NavigationItem } from '@my-billings/shared';
import { NavLink } from 'react-router-dom';
import { getIconComponent } from '@/core/navigation/icon-map';
import { useNavigation } from '@/core/navigation/NavigationContext';
import { cn } from '@/lib/utils';

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { items, isLoading } = useNavigation();

  return (
    <>
      <MobileOverlay isOpen={isOpen} onClick={onClose} />
      <SidebarContainer isOpen={isOpen}>
        {isLoading ? <SidebarSkeleton /> : <SidebarNav items={items} onItemClick={onClose} />}
      </SidebarContainer>
    </>
  );
}

function MobileOverlay({ isOpen, onClick }: { isOpen: boolean; onClick: () => void }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 z-30 lg:hidden animate-in fade-in duration-200"
      onClick={onClick}
      aria-hidden="true"
    />
  );
}

function SidebarContainer({ isOpen, children }: { isOpen: boolean; children: React.ReactNode }) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r z-40',
        'w-64 transition-transform duration-300',
        'lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {children}
    </aside>
  );
}

function SidebarNav({ items, onItemClick }: { items: NavigationItem[]; onItemClick: () => void }) {
  return (
    <nav className="p-4 space-y-1">
      {items.map((item) => (
        <SidebarNavItem key={item.path} item={item} onClick={onItemClick} />
      ))}
    </nav>
  );
}

function SidebarNavItem({ item, onClick }: { item: NavigationItem; onClick: () => void }) {
  const IconComponent = getIconComponent(item.icon);

  if (!IconComponent) {
    return null;
  }

  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
          'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
          isActive && 'bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 hover:text-blue-800'
        )
      }
    >
      <IconComponent className="w-5 h-5" />
      <span>{item.label}</span>
    </NavLink>
  );
}

function SidebarSkeleton() {
  const skeletonItems = Array.from({ length: 6 }, (_, i) => ({ id: `skeleton-${i}` }));

  return (
    <nav className="p-4 space-y-1">
      {skeletonItems.map((item) => (
        <div key={item.id} className="flex items-center gap-3 px-4 py-3 rounded-lg animate-pulse">
          <div className="w-5 h-5 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded flex-1" />
        </div>
      ))}
    </nav>
  );
}
