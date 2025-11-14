import type {
  BandeiraCartao,
  CreateCartaoDTO,
  TipoCartao,
  UpdateCartaoDTO,
} from '@my-billings/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

type Cartao = {
  _id: string;
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  usuarioId: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
};

type CartoesResponse = {
  success: boolean;
  data: Cartao[];
  total: number;
};

type CartaoResponse = {
  success: boolean;
  data: Cartao;
  message?: string;
};

export const useCartoes = () => {
  return useQuery<Cartao[]>({
    queryKey: ['cartoes'],
    queryFn: async () => {
      const response = await api.get<CartoesResponse>('/cartoes');
      return response.data.data;
    },
  });
};

export const useCreateCartao = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<CreateCartaoDTO, 'usuarioId'>) => {
      const response = await api.post<CartaoResponse>('/cartoes', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartoes'] });
    },
  });
};

export const useUpdateCartao = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCartaoDTO }) => {
      const response = await api.put<CartaoResponse>(`/cartoes/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartoes'] });
    },
  });
};

export const useDeleteCartao = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/cartoes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartoes'] });
    },
  });
};

type FaturaCartaoResponse = {
  success: boolean;
  data: {
    faturaAtual: number;
    limiteDisponivel: number;
    percentualUso: number;
    alertaLimite: boolean;
  };
};

export const useFaturaCartao = (cartaoId: string) => {
  return useQuery({
    queryKey: ['cartao-fatura', cartaoId],
    queryFn: async () => {
      const response = await api.get<FaturaCartaoResponse>(`/cartoes/${cartaoId}/fatura`);
      return response.data.data;
    },
    enabled: !!cartaoId,
  });
};
