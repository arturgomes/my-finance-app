import type {
  CategoryDistribution,
  ForecastDataPoint,
  Insight,
  NetWorthDataPoint,
  SpendingComparison,
  TrendDataPoint,
} from '@my-billings/shared/types/analytics.types';
import { useQuery } from '@tanstack/react-query';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3333';

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

async function apiRequest<T>(endpoint: string): Promise<T> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro na requisição');
  }

  const result: ApiResponse<T> = await response.json();
  return result.data;
}

/**
 * Hook to fetch spending trends over specified months
 */
export function useSpendingTrends(months: 3 | 6 | 12 = 6) {
  return useQuery<TrendDataPoint[]>({
    queryKey: ['analytics', 'trends', months],
    queryFn: () => apiRequest<TrendDataPoint[]>(`/dashboard/analytics/trends?months=${months}`),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch category distribution for pie/donut charts
 */
export function useCategoryDistribution(mes?: number, ano?: number) {
  const queryParams = new URLSearchParams();
  if (mes) queryParams.append('mes', mes.toString());
  if (ano) queryParams.append('ano', ano.toString());

  const queryString = queryParams.toString();
  const endpoint = `/dashboard/analytics/category-distribution${queryString ? `?${queryString}` : ''}`;

  return useQuery<CategoryDistribution[]>({
    queryKey: ['analytics', 'category-distribution', mes, ano],
    queryFn: () => apiRequest<CategoryDistribution[]>(endpoint),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook to fetch net worth history over specified months
 */
export function useNetWorthHistory(months: 6 | 12 = 6) {
  return useQuery<NetWorthDataPoint[]>({
    queryKey: ['analytics', 'net-worth-history', months],
    queryFn: () =>
      apiRequest<NetWorthDataPoint[]>(`/dashboard/analytics/net-worth-history?months=${months}`),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook to fetch month-over-month spending comparison
 */
export function useSpendingComparison() {
  return useQuery<SpendingComparison>({
    queryKey: ['analytics', 'spending-comparison'],
    queryFn: () => apiRequest<SpendingComparison>('/dashboard/analytics/spending-comparison'),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook to fetch smart financial insights
 */
export function useInsights() {
  return useQuery<Insight[]>({
    queryKey: ['analytics', 'insights'],
    queryFn: () => apiRequest<Insight[]>('/dashboard/analytics/insights'),
    staleTime: 10 * 60 * 1000, // 10 minutes (insights change less frequently)
  });
}

/**
 * Hook to fetch cashflow forecast
 */
export function useCashflowForecast(days: 7 | 15 | 30 = 30) {
  return useQuery<ForecastDataPoint[]>({
    queryKey: ['analytics', 'cashflow-forecast', days],
    queryFn: () =>
      apiRequest<ForecastDataPoint[]>(`/dashboard/analytics/cashflow-forecast?days=${days}`),
    staleTime: 5 * 60 * 1000,
  });
}
