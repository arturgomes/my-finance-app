import type {
  ImportacaoFilters,
  ImportacaoResponse,
  ListImportacoesResponse,
} from '@my-billings/shared/types/importacao.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3333';

type ApiError = {
  error: string;
  details?: string | Record<string, unknown>;
  validationErrors?: Array<{ field: string; message: string }>;
};

async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorData: ApiError = await response.json();

    let errorMessage = errorData.error || 'Erro na requisição';

    if (errorData.validationErrors && errorData.validationErrors.length > 0) {
      const validationMessages = errorData.validationErrors
        .map((err) => `${err.field}: ${err.message}`)
        .join(', ');
      errorMessage = `${errorMessage}: ${validationMessages}`;
    } else if (errorData.details) {
      if (typeof errorData.details === 'string') {
        errorMessage = `${errorMessage}: ${errorData.details}`;
      } else if (errorData.details.arquivoNome) {
        errorMessage = `${errorMessage} (${errorData.details.arquivoNome})`;
      }
    }

    throw new Error(errorMessage);
  }

  return response.json();
}

export function useImportHistory(filters?: ImportacaoFilters) {
  const queryParams = new URLSearchParams();

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    }
  }

  const queryString = queryParams.toString();
  const endpoint = `/importacoes${queryString ? `?${queryString}` : ''}`;

  return useQuery<ListImportacoesResponse>({
    queryKey: ['importacoes', filters],
    queryFn: () => apiRequest<ListImportacoesResponse>(endpoint),
  });
}

export function useImportDetails(id: string | undefined) {
  return useQuery<ImportacaoResponse>({
    queryKey: ['importacoes', id],
    queryFn: () => apiRequest<ImportacaoResponse>(`/importacoes/${id}`),
    enabled: !!id,
  });
}

type UploadCreditCardParams = {
  file: File;
  cardId?: string;
};

export function useUploadCreditCard() {
  const queryClient = useQueryClient();

  return useMutation<ImportacaoResponse, Error, UploadCreditCardParams>({
    mutationFn: async ({ file, cardId }) => {
      const formData = new FormData();
      formData.append('file', file);
      if (cardId) {
        formData.append('cardId', cardId);
      }

      return apiRequest<ImportacaoResponse>('/upload/cartao', {
        method: 'POST',
        body: formData,
        headers: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['importacoes'] });
      queryClient.invalidateQueries({ queryKey: ['transacoes'] });
      queryClient.invalidateQueries({ queryKey: ['cartoes'] });
    },
  });
}

export function useUploadBankStatement() {
  const queryClient = useQueryClient();

  return useMutation<ImportacaoResponse, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);

      return apiRequest<ImportacaoResponse>('/upload/extrato', {
        method: 'POST',
        body: formData,
        headers: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['importacoes'] });
      queryClient.invalidateQueries({ queryKey: ['transacoes'] });
      queryClient.invalidateQueries({ queryKey: ['contas'] });
    },
  });
}

export function useUploadBoleto() {
  const queryClient = useQueryClient();

  return useMutation<ImportacaoResponse, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);

      return apiRequest<ImportacaoResponse>('/upload/boleto', {
        method: 'POST',
        body: formData,
        headers: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['importacoes'] });
      queryClient.invalidateQueries({ queryKey: ['boletos'] });
      queryClient.invalidateQueries({ queryKey: ['transacoes'] });
    },
  });
}
