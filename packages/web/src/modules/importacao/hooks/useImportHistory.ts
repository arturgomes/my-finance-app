import type { Importacao, StatusImportacao, TipoImportacao } from '@my-billings/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';

type ListImportacoesParams = {
  tipo?: TipoImportacao;
  status?: StatusImportacao;
  limit?: number;
  offset?: number;
};

type ListImportacoesResponse = {
  success: boolean;
  data: Importacao[];
  total: number;
  limit: number;
  offset: number;
};

type GetImportacaoResponse = {
  success: boolean;
  data: Importacao;
};

export const useImportHistory = (params: ListImportacoesParams = {}) => {
  const queryParams = new URLSearchParams();

  if (params.tipo) queryParams.append('tipo', params.tipo);
  if (params.status) queryParams.append('status', params.status);
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.offset) queryParams.append('offset', params.offset.toString());

  return useQuery({
    queryKey: ['import-history', params],
    queryFn: async () => {
      const response = await api.get<ListImportacoesResponse>(
        `/importacoes?${queryParams.toString()}`
      );
      return response.data;
    },
  });
};

export const useImportDetails = (importId: string | null) => {
  return useQuery({
    queryKey: ['import-details', importId],
    queryFn: async () => {
      if (!importId) throw new Error('Import ID is required');
      const response = await api.get<GetImportacaoResponse>(`/importacoes/${importId}`);
      return response.data.data;
    },
    enabled: !!importId,
  });
};
