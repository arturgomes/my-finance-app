import type { LucideIcon } from 'lucide-react';
import {
  ArrowRightLeft,
  Banknote,
  BarChart3,
  Code,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  Home,
  Tag,
  Target,
  TrendingUp,
  Upload,
  Wallet,
} from 'lucide-react';

export const ICON_MAP: Record<string, LucideIcon> = {
  Home,
  ArrowRightLeft,
  Wallet,
  CreditCard,
  Banknote,
  FileText,
  TrendingUp,
  Target,
  Tag,
  BarChart3,
  Download,
  Upload,
  Code,
  DollarSign,
};

export function getIconComponent(iconName: string): LucideIcon | null {
  return ICON_MAP[iconName] || null;
}
