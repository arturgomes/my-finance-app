import type {
  Categoria,
  CategoriaErrorResponse,
  CreateCategoriaRequest,
  CreateCategoriaResponse,
  DeleteCategoriaResponse,
  GetCategoriaResponse,
  UpdateCategoriaRequest,
  UpdateCategoriaResponse,
} from '@my-billings/shared/types/categoria.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

type CategoriaWithMongoId = Omit<Categoria, 'id'> & { _id: string; ativo: boolean };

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
    const error: CategoriaErrorResponse = await response.json();
    throw new Error(error.error || 'Erro na requisição');
  }

  return response.json();
}

type ListCategoriasWithMongoIdResponse = {
  success: boolean;
  data: CategoriaWithMongoId[];
  total: number;
};

export const useCategorias = () => {
  return useQuery({
    queryKey: ['categorias'],
    queryFn: () => apiRequest<ListCategoriasWithMongoIdResponse>('/categorias'),
  });
};

export const useCategoria = (id: string) => {
  return useQuery({
    queryKey: ['categoria', id],
    queryFn: () => apiRequest<GetCategoriaResponse>(`/categorias/${id}`),
    enabled: !!id,
  });
};

export const useCreateCategoria = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCategoriaRequest) =>
      apiRequest<CreateCategoriaResponse>('/categorias', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] });
    },
  });
};

export const useUpdateCategoria = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoriaRequest }) =>
      apiRequest<UpdateCategoriaResponse>(`/categorias/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] });
      queryClient.invalidateQueries({ queryKey: ['categoria', variables.id] });
    },
  });
};

export const useDeleteCategoria = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<DeleteCategoriaResponse>(`/categorias/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] });
    },
  });
};

export const useSetDefaultCategoria = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<UpdateCategoriaResponse>(`/categorias/${id}/default`, {
        method: 'PATCH',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] });
    },
  });
};
