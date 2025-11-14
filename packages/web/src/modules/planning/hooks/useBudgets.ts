import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

type OrcamentoId = string & { readonly __brand: 'OrcamentoId' };
type CategoriaId = string & { readonly __brand: 'CategoriaId' };

type Orcamento = {
  _id: OrcamentoId;
  usuarioId: string;
  categoriaId: CategoriaId;
  mes: number;
  ano: number;
  limite: number;
  createdAt: string;
  updatedAt: string;
};

type ConsumoOrcamento = {
  orcamento: Orcamento;
  consumo: number;
  percentual: number;
  disponivel: number;
  cor: 'verde' | 'amarelo' | 'vermelho' | 'vermelho_escuro';
};

type CreateOrcamentoRequest = {
  categoriaId: string;
  mes: number;
  ano: number;
  limite: number;
};

type UpdateOrcamentoRequest = {
  limite: number;
};

type BudgetFilters = {
  mes?: number;
  ano?: number;
};

export function useBudgets(filters?: BudgetFilters) {
  const queryParams = new URLSearchParams();

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    }
  }

  const queryString = queryParams.toString();
  const endpoint = `/budgets${queryString ? `?${queryString}` : ''}`;

  return useQuery({
    queryKey: ['budgets', filters],
    queryFn: async () => {
      const response = await api.get<{ budgets: Orcamento[] }>(endpoint);
      return response.data;
    },
  });
}

export function useBudget(id: string) {
  return useQuery({
    queryKey: ['budget', id],
    queryFn: async () => {
      const response = await api.get<{ budget: Orcamento }>(`/budgets/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

export function useBudgetConsumption(orcamentoId: string) {
  return useQuery({
    queryKey: ['budget-consumption', orcamentoId],
    queryFn: async () => {
      const response = await api.get<ConsumoOrcamento>(`/budgets/${orcamentoId}/consumption`);
      return response.data;
    },
    enabled: !!orcamentoId,
  });
}

export function useCreateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateOrcamentoRequest) => {
      const response = await api.post<{ budget: Orcamento }>('/budgets', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
}

export function useUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateOrcamentoRequest }) => {
      const response = await api.put<{ budget: Orcamento }>(`/budgets/${id}`, data);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budget', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['budget-consumption', variables.id] });
    },
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete<{ success: boolean }>(`/budgets/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
}
