import type { NavigationItem } from '@my-billings/shared';
import { useLocation } from 'react-router-dom';
import { useNavigation } from './NavigationContext';

export function useCurrentNavigation(): NavigationItem | null {
  const { items } = useNavigation();
  const location = useLocation();

  const currentItem = items.find((item) => item.path === location.pathname);

  return currentItem || null;
}
