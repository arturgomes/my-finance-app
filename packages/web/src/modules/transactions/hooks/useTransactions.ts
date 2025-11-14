import type {
  CreateTransacaoRequest,
  CreateTransacaoResponse,
  DeleteTransacaoResponse,
  GetTransacaoResponse,
  ListParcelasResponse,
  ListTransacoesResponse,
  PagarParcelaResponse,
  TransacaoFilters,
  UpdateTransacaoRequest,
  UpdateTransacaoResponse,
} from '@my-billings/shared/types/transacao.types';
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

export function useTransactions(
  filters?: TransacaoFilters,
  options?: { keepPreviousData?: boolean }
) {
  const queryParams = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    });
  }

  const queryString = queryParams.toString();
  const endpoint = `/transacoes${queryString ? `?${queryString}` : ''}`;

  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => apiRequest<ListTransacoesResponse>(endpoint),
    placeholderData: options?.keepPreviousData ? (previousData) => previousData : undefined,
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: ['transaction', id],
    queryFn: () => apiRequest<GetTransacaoResponse>(`/transacoes/${id}`),
    enabled: !!id,
  });
}

export function useSearchTransactions(query: string) {
  return useQuery({
    queryKey: ['transactions', 'search', query],
    queryFn: () =>
      apiRequest<ListTransacoesResponse>(`/transacoes/search?q=${encodeURIComponent(query)}`),
    enabled: query.length >= 2,
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTransacaoRequest) =>
      apiRequest<CreateTransacaoResponse>('/transacoes', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTransacaoRequest }) =>
      apiRequest<UpdateTransacaoResponse>(`/transacoes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction', variables.id] });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, deleteAll }: { id: string; deleteAll?: boolean }) =>
      apiRequest<DeleteTransacaoResponse>(
        `/transacoes/${id}${deleteAll ? '?deleteAll=true' : ''}`,
        {
          method: 'DELETE',
        }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useEfetivarTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<UpdateTransacaoResponse>(`/transacoes/${id}/efetivar`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    onSuccess: (_result, id) => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
    },
  });
}

export function useCancelarTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<UpdateTransacaoResponse>(`/transacoes/${id}/cancelar`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    onSuccess: (_result, id) => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
    },
  });
}

export function useParcelas(transacaoId: string) {
  return useQuery({
    queryKey: ['parcelas', transacaoId],
    queryFn: () => apiRequest<ListParcelasResponse>(`/transacoes/${transacaoId}/parcelas`),
    enabled: !!transacaoId,
  });
}

export function usePagarParcela() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (parcelaId: string) =>
      apiRequest<PagarParcelaResponse>(`/parcelas/${parcelaId}/pagar`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parcelas'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
