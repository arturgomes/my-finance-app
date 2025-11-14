import type { LucideIcon } from 'lucide-react';
import {
  ArrowRightLeft,
  Banknote,
  CreditCard,
  FileText,
  Home,
  Tag,
  Target,
  Wallet,
} from 'lucide-react';
import { ROUTES } from './routes';

export type Breadcrumb = {
  label: string;
  path: string;
};

export type NavItemConfig = {
  path: string;
  label: string;
  icon: LucideIcon;
  parent?: string;
  breadcrumbs: Breadcrumb[];
};

export const NAVIGATION_CONFIG: Record<string, NavItemConfig> = {
  [ROUTES.DASHBOARD]: {
    path: ROUTES.DASHBOARD,
    label: 'Dashboard',
    icon: Home,
    breadcrumbs: [{ label: 'Dashboard', path: ROUTES.DASHBOARD }],
  },
  [ROUTES.TRANSACTIONS]: {
    path: ROUTES.TRANSACTIONS,
    label: 'Transações',
    icon: ArrowRightLeft,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Transações', path: ROUTES.TRANSACTIONS },
    ],
  },
  [ROUTES.CONTAS]: {
    path: ROUTES.CONTAS,
    label: 'Contas',
    icon: Wallet,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Contas', path: ROUTES.CONTAS },
    ],
  },
  [ROUTES.CARTOES]: {
    path: ROUTES.CARTOES,
    label: 'Cartões',
    icon: CreditCard,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Cartões', path: ROUTES.CARTOES },
    ],
  },
  [ROUTES.EMPRESTIMOS]: {
    path: ROUTES.EMPRESTIMOS,
    label: 'Empréstimos',
    icon: Banknote,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Empréstimos', path: ROUTES.EMPRESTIMOS },
    ],
  },
  [ROUTES.BOLETOS]: {
    path: ROUTES.BOLETOS,
    label: 'Boletos',
    icon: FileText,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Boletos', path: ROUTES.BOLETOS },
    ],
  },
  [ROUTES.PLANNING]: {
    path: ROUTES.PLANNING,
    label: 'Planejamento',
    icon: Target,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Planejamento', path: ROUTES.PLANNING },
    ],
  },
  [ROUTES.CATEGORIAS]: {
    path: ROUTES.CATEGORIAS,
    label: 'Categorias',
    icon: Tag,
    breadcrumbs: [
      { label: 'Dashboard', path: ROUTES.DASHBOARD },
      { label: 'Categorias', path: ROUTES.CATEGORIAS },
    ],
  },
} as const;

export const NAV_ITEMS = Object.values(NAVIGATION_CONFIG);
