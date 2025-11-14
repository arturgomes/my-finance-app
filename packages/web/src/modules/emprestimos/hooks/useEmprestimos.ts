import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

export type StatusEmprestimo = 'ativo' | 'quitado' | 'atrasado';

export type Emprestimo = {
  _id: string;
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: string;
  dataFim: string;
  numeroParcelas: number;
  valorParcela: number;
  usuarioId: string;
  contaOrigemId?: string;
  status: StatusEmprestimo;
  observacoes?: string;
  createdAt: string;
  updatedAt: string;
};

export type Parcela = {
  _id: string;
  emprestimoId: string;
  numero: number;
  dataVencimento: string;
  valor: number;
  valorJuros: number;
  valorPrincipal: number;
  status: 'pendente' | 'paga' | 'atrasada';
  dataPagamento?: string;
  createdAt: string;
  updatedAt: string;
};

type EmprestimosResponse = {
  success: boolean;
  data: Emprestimo[];
};

type EmprestimoResponse = {
  success: boolean;
  data: Emprestimo;
  message?: string;
};

type ParcelasResponse = {
  success: boolean;
  data: Parcela[];
};

type ParcelaResponse = {
  success: boolean;
  data: Parcela;
  message?: string;
};

export type CreateEmprestimoDTO = {
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: string;
  numeroParcelas: number;
  contaOrigemId?: string;
  observacoes?: string;
};

export type UpdateEmprestimoDTO = {
  descricao?: string;
  observacoes?: string;
  status?: StatusEmprestimo;
};

export const useEmprestimos = (status?: StatusEmprestimo) => {
  return useQuery<Emprestimo[]>({
    queryKey: ['emprestimos', status],
    queryFn: async () => {
      const endpoint = status ? `/emprestimos?status=${status}` : '/emprestimos';
      const response = await api.get<EmprestimosResponse>(endpoint);
      return response.data.data;
    },
  });
};

export const useEmprestimo = (id: string) => {
  return useQuery<Emprestimo>({
    queryKey: ['emprestimos', id],
    queryFn: async () => {
      const response = await api.get<EmprestimoResponse>(`/emprestimos/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useCreateEmprestimo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEmprestimoDTO) => {
      const response = await api.post<EmprestimoResponse>('/emprestimos', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emprestimos'] });
    },
  });
};

export const useUpdateEmprestimo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateEmprestimoDTO }) => {
      const response = await api.put<EmprestimoResponse>(`/emprestimos/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emprestimos'] });
    },
  });
};

export const useDeleteEmprestimo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/emprestimos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emprestimos'] });
    },
  });
};

export const useParcelas = (emprestimoId: string) => {
  return useQuery<Parcela[]>({
    queryKey: ['parcelas', emprestimoId],
    queryFn: async () => {
      const response = await api.get<ParcelasResponse>(`/emprestimos/${emprestimoId}/parcelas`);
      return response.data.data;
    },
    enabled: !!emprestimoId,
  });
};

export const usePagarParcela = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      parcelaId,
      dataPagamento,
    }: {
      parcelaId: string;
      dataPagamento?: string;
    }) => {
      const response = await api.post<ParcelaResponse>(`/emprestimos/parcelas/${parcelaId}/pagar`, {
        dataPagamento,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parcelas'] });
      queryClient.invalidateQueries({ queryKey: ['emprestimos'] });
    },
  });
};
