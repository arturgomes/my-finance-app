import type {
  BoletoFilters,
  CancelBoletoResponse,
  CreateBoletoRequest,
  CreateBoletoResponse,
  DeleteBoletoResponse,
  GetBoletoResponse,
  ListBoletosResponse,
  MarkBoletoAsPaidRequest,
  MarkBoletoAsPaidResponse,
  PayBoletoRequest,
  PayBoletoResponse,
  UpdateBoletoRequest,
  UpdateBoletoResponse,
} from '@my-billings/shared/types/boleto.types';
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

export function useBoletos(filters?: BoletoFilters) {
  const queryParams = new URLSearchParams();

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    }
  }

  const queryString = queryParams.toString();
  const endpoint = `/boletos${queryString ? `?${queryString}` : ''}`;

  return useQuery<ListBoletosResponse>({
    queryKey: ['boletos', filters],
    queryFn: () => apiRequest<ListBoletosResponse>(endpoint),
  });
}

export function useBoleto(id: string | undefined) {
  return useQuery<GetBoletoResponse>({
    queryKey: ['boletos', id],
    queryFn: () => apiRequest<GetBoletoResponse>(`/boletos/${id}`),
    enabled: !!id,
  });
}

export function useVencimentosProximos(days = 7) {
  return useQuery<ListBoletosResponse>({
    queryKey: ['boletos', 'vencimentos', days],
    queryFn: () => apiRequest<ListBoletosResponse>(`/boletos/vencimentos?days=${days}`),
  });
}

export function useCreateBoleto() {
  const queryClient = useQueryClient();

  return useMutation<CreateBoletoResponse, Error, CreateBoletoRequest>({
    mutationFn: (data) =>
      apiRequest<CreateBoletoResponse>('/boletos', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
    },
  });
}

export function useUpdateBoleto(id: string) {
  const queryClient = useQueryClient();

  return useMutation<UpdateBoletoResponse, Error, UpdateBoletoRequest>({
    mutationFn: (data) =>
      apiRequest<UpdateBoletoResponse>(`/boletos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
      queryClient.invalidateQueries({ queryKey: ['boletos', id] });
    },
  });
}

export function useDeleteBoleto() {
  const queryClient = useQueryClient();

  return useMutation<DeleteBoletoResponse, Error, string>({
    mutationFn: (id) =>
      apiRequest<DeleteBoletoResponse>(`/boletos/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
    },
  });
}

export function usePagarBoleto() {
  const queryClient = useQueryClient();

  return useMutation<PayBoletoResponse, Error, { id: string; data: PayBoletoRequest }>({
    mutationFn: ({ id, data }) =>
      apiRequest<PayBoletoResponse>(`/boletos/${id}/pagar`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
      queryClient.invalidateQueries({ queryKey: ['transacoes'] });
      queryClient.invalidateQueries({ queryKey: ['contas'] });
    },
  });
}

export function useMarcarBoletoComoPago() {
  const queryClient = useQueryClient();

  return useMutation<
    MarkBoletoAsPaidResponse,
    Error,
    { id: string; data: MarkBoletoAsPaidRequest }
  >({
    mutationFn: ({ id, data }) =>
      apiRequest<MarkBoletoAsPaidResponse>(`/boletos/${id}/marcar-pago`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
    },
  });
}

export function useCancelarBoleto() {
  const queryClient = useQueryClient();

  return useMutation<CancelBoletoResponse, Error, string>({
    mutationFn: (id) =>
      apiRequest<CancelBoletoResponse>(`/boletos/${id}/cancelar`, {
        method: 'POST',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
    },
  });
}
