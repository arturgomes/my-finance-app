import type { ConsumoMensalData } from '@my-billings/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';

type ConsumoMensalResponse = {
  success: boolean;
  data: ConsumoMensalData;
};

type UseConsumoMensalParams = {
  mes: string;
  includeTransacoes?: boolean;
  enabled?: boolean;
};

export const useConsumoMensal = ({
  mes,
  includeTransacoes = false,
  enabled = true,
}: UseConsumoMensalParams) => {
  return useQuery({
    queryKey: ['cartoes-consumo-mensal', mes, includeTransacoes],
    queryFn: async () => {
      const params = new URLSearchParams({ mes });

      if (includeTransacoes) {
        params.append('includeTransacoes', 'true');
      }

      const response = await api.get<ConsumoMensalResponse>(
        `/cartoes/consumo-mensal?${params.toString()}`
      );

      return response.data.data;
    },
    enabled: enabled && !!mes && /^\d{4}-\d{2}$/.test(mes),
    staleTime: 1000 * 60 * 5,
  });
};
