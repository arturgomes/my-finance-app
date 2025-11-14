import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

type MetaId = string & { readonly __brand: 'MetaId' };
type CategoriaId = string & { readonly __brand: 'CategoriaId' };

type MetaStatus = 'em_andamento' | 'concluida' | 'cancelada';

type Meta = {
  _id: MetaId;
  usuarioId: string;
  descricao: string;
  valorAlvo: number;
  valorAtual: number;
  dataInicio: string;
  dataAlvo: string;
  dataConclusao?: string;
  status: MetaStatus;
  categoriaId?: CategoriaId;
  observacoes?: string;
  createdAt: string;
  updatedAt: string;
};

type ProgressoMeta = {
  percentual: number;
  valorAtual: number;
  valorAlvo: number;
  valorRestante: number;
  projecaoConclusao?: string;
};

type CreateMetaRequest = {
  descricao: string;
  valorAlvo: number;
  dataInicio: string;
  dataAlvo: string;
  categoriaId?: string;
  observacoes?: string;
};

type UpdateMetaRequest = {
  descricao?: string;
  valorAlvo?: number;
  dataAlvo?: string;
  categoriaId?: string;
  observacoes?: string;
  status?: MetaStatus;
};

type GoalFilters = {
  status?: MetaStatus;
};

export function useGoals(filters?: GoalFilters) {
  const queryParams = new URLSearchParams();

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    }
  }

  const queryString = queryParams.toString();
  const endpoint = `/goals${queryString ? `?${queryString}` : ''}`;

  return useQuery({
    queryKey: ['goals', filters],
    queryFn: async () => {
      const response = await api.get<{ goals: Meta[] }>(endpoint);
      return response.data;
    },
  });
}

export function useGoal(id: string) {
  return useQuery({
    queryKey: ['goal', id],
    queryFn: async () => {
      const response = await api.get<{ goal: Meta }>(`/goals/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

export function useGoalProgress(metaId: string) {
  return useQuery({
    queryKey: ['goal-progress', metaId],
    queryFn: async () => {
      const response = await api.get<ProgressoMeta>(`/goals/${metaId}/progress`);
      return response.data;
    },
    enabled: !!metaId,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateMetaRequest) => {
      const response = await api.post<{ goal: Meta }>('/goals', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateMetaRequest }) => {
      const response = await api.put<{ goal: Meta }>(`/goals/${id}`, data);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goal', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['goal-progress', variables.id] });
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete<{ success: boolean }>(`/goals/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

export function useLinkTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ metaId, transacaoId }: { metaId: string; transacaoId: string }) => {
      const response = await api.post<{ goal: Meta }>(`/goals/${metaId}/link/${transacaoId}`, {});
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goal', variables.metaId] });
      queryClient.invalidateQueries({ queryKey: ['goal-progress', variables.metaId] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useUnlinkTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ metaId, transacaoId }: { metaId: string; transacaoId: string }) => {
      const response = await api.delete<{ goal: Meta }>(`/goals/${metaId}/link/${transacaoId}`);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goal', variables.metaId] });
      queryClient.invalidateQueries({ queryKey: ['goal-progress', variables.metaId] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
