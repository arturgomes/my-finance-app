import type { CreateContaDTO, TipoConta, UpdateContaDTO } from '@my-billings/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

type Conta = {
  _id: string;
  nome: string;
  tipo: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  cor?: string;
  saldoInicial: number;
  saldoAtual: number;
  usuarioId: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
};

type ContasResponse = {
  success: boolean;
  data: Conta[];
  total: number;
};

type ContaResponse = {
  success: boolean;
  data: Conta;
  message?: string;
};

export const useContas = () => {
  return useQuery<Conta[]>({
    queryKey: ['contas'],
    queryFn: async () => {
      const response = await api.get<ContasResponse>('/contas');
      return response.data.data;
    },
  });
};

export const useCreateConta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<CreateContaDTO, 'usuarioId'>) => {
      const response = await api.post<ContaResponse>('/contas', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contas'] });
    },
  });
};

export const useUpdateConta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateContaDTO }) => {
      const response = await api.put<ContaResponse>(`/contas/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contas'] });
    },
  });
};

export const useDeleteConta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/contas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contas'] });
    },
  });
};
