import type {
  CreateRegraCategorizacaoRequest,
  CreateRegraCategorizacaoResponse,
  DeleteRegraCategorizacaoResponse,
  GetRegraCategorizacaoResponse,
  ListRegrasCategorizacaoResponse,
  RegraCategorizacaoFilters,
  UpdateRegraCategorizacaoRequest,
  UpdateRegraCategorizacaoResponse,
} from '@my-billings/shared/types/regra-categorizacao.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3333';

async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erro na requisição');
  }

  return response.json();
}

export function useRules(filters?: RegraCategorizacaoFilters) {
  const queryParams = new URLSearchParams();

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    }
  }

  const queryString = queryParams.toString();
  const endpoint = `/regras-categorizacao${queryString ? `?${queryString}` : ''}`;

  return useQuery<ListRegrasCategorizacaoResponse>({
    queryKey: ['regras-categorizacao', filters],
    queryFn: () => apiRequest<ListRegrasCategorizacaoResponse>(endpoint),
  });
}

export function useRule(id: string | undefined) {
  return useQuery<GetRegraCategorizacaoResponse>({
    queryKey: ['regras-categorizacao', id],
    queryFn: () => apiRequest<GetRegraCategorizacaoResponse>(`/regras-categorizacao/${id}`),
    enabled: !!id,
  });
}

export function useCreateRule() {
  const queryClient = useQueryClient();

  return useMutation<CreateRegraCategorizacaoResponse, Error, CreateRegraCategorizacaoRequest>({
    mutationFn: (data) =>
      apiRequest<CreateRegraCategorizacaoResponse>('/regras-categorizacao', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regras-categorizacao'] });
    },
  });
}

export function useUpdateRule(id: string) {
  const queryClient = useQueryClient();

  return useMutation<UpdateRegraCategorizacaoResponse, Error, UpdateRegraCategorizacaoRequest>({
    mutationFn: (data) =>
      apiRequest<UpdateRegraCategorizacaoResponse>(`/regras-categorizacao/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regras-categorizacao'] });
      queryClient.invalidateQueries({ queryKey: ['regras-categorizacao', id] });
    },
  });
}

export function useDeleteRule() {
  const queryClient = useQueryClient();

  return useMutation<DeleteRegraCategorizacaoResponse, Error, string>({
    mutationFn: (id) =>
      apiRequest<DeleteRegraCategorizacaoResponse>(`/regras-categorizacao/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regras-categorizacao'] });
    },
  });
}
