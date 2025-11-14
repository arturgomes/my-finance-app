import type {
  LimitCheckResult,
  NavigationData,
  NavigationItem,
  Plan,
  PlanLimits,
  PlanUsage,
} from '@my-billings/shared';
import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../../services/api';

type NavigationContextValue = {
  items: NavigationItem[];
  plan: Plan | null;
  usage: PlanUsage | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  checkLimit: (resource: keyof PlanUsage) => LimitCheckResult;
};

const NavigationContext = createContext<NavigationContextValue | undefined>(undefined);

const CACHE_KEY = 'navigation_cache';
const CACHE_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

type CachedData = {
  data: NavigationData;
  timestamp: number;
};

function getCachedNavigation(): NavigationData | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      return null;
    }

    const parsedCache: CachedData = JSON.parse(cached);
    const isExpired = Date.now() - parsedCache.timestamp > CACHE_EXPIRY_MS;

    if (isExpired) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return parsedCache.data;
  } catch {
    return null;
  }
}

function setCachedNavigation(data: NavigationData): void {
  try {
    const cacheData: CachedData = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch {
    // Ignore cache write errors
  }
}

type NavigationProviderProps = {
  children: ReactNode;
};

async function fetchNavigationData(): Promise<NavigationData> {
  const response = await api.get<{ success: boolean; data: NavigationData }>('/navigation');

  if (!response.data.success) {
    throw new Error('Failed to fetch navigation');
  }

  return response.data.data;
}

function handleNavigationSuccess(
  data: NavigationData,
  setData: (data: NavigationData) => void
): void {
  setData(data);
  setCachedNavigation(data);
}

function handleNavigationError(
  err: unknown,
  setError: (error: Error) => void,
  setData: (data: NavigationData | null) => void
): void {
  const errorObj = err instanceof Error ? err : new Error('Failed to fetch navigation');
  setError(errorObj);

  const cached = getCachedNavigation();
  if (cached) {
    setData(cached);
  }
}

export function NavigationProvider({ children }: NavigationProviderProps) {
  const [data, setData] = useState<NavigationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchNavigation = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const navigationData = await fetchNavigationData();
      handleNavigationSuccess(navigationData, setData);
    } catch (err) {
      handleNavigationError(err, setError, setData);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Try cached data first
    const cached = getCachedNavigation();
    if (cached) {
      setData(cached);
      setIsLoading(false);
    }

    // Fetch fresh data
    fetchNavigation();
  }, [fetchNavigation]);

  const checkLimit = useCallback(
    (resource: keyof PlanUsage): LimitCheckResult => {
      if (!data?.plan) {
        return {
          canAdd: false,
          message: 'Plano não encontrado. Entre em contato com o suporte.',
        };
      }

      const usage = data.plan.usage[resource] || 0;
      const limit =
        data.plan.limits[
          `max${resource.charAt(0).toUpperCase() + resource.slice(1)}` as keyof PlanLimits
        ];

      if (limit === -1) {
        return { canAdd: true };
      }

      if (usage >= limit) {
        const resourceLabels: Record<keyof PlanUsage, string> = {
          transactions: 'transações',
          accounts: 'contas',
          creditCards: 'cartões',
          loans: 'empréstimos',
          boletos: 'boletos',
          investments: 'investimentos',
          categories: 'categorias',
          budgets: 'orçamentos',
          goals: 'metas',
        };

        return {
          canAdd: false,
          message: `Você atingiu o limite de ${limit} ${resourceLabels[resource]}. Faça upgrade para adicionar mais.`,
        };
      }

      return { canAdd: true };
    },
    [data]
  );

  const value: NavigationContextValue = {
    items: data?.items || [],
    plan: data?.plan || null,
    usage: data?.plan?.usage || null,
    isLoading,
    error,
    refetch: fetchNavigation,
    checkLimit,
  };

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationContextValue {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within NavigationProvider');
  }
  return context;
}
