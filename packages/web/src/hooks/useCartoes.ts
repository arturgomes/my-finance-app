import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

type Cartao = {
  _id: string;
  nome: string;
  tipo: 'credito' | 'debito' | 'credito_debito';
  bandeira: 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard' | 'outro';
  ultimosDigitos: string;
  limite?: number;
  diaVencimento?: number;
  diaFechamento?: number;
  ativo: boolean;
};

type CartoesResponse = {
  success: boolean;
  data: Cartao[];
  total: number;
};

export const useCartoes = (ativo?: boolean) => {
  return useQuery({
    queryKey: ['cartoes', ativo],
    queryFn: async () => {
      const queryParams = ativo !== undefined ? `?ativo=${ativo}` : '';
      const response = await api.get<CartoesResponse>(`/cartoes${queryParams}`);
      return response.data.data;
    },
  });
};
