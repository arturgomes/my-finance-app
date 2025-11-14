import type {
  Indexador,
  LiquidezInvestimento,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
  TipoRendimento,
} from '@my-billings/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

type InvestmentId = string & { readonly __brand: 'InvestmentId' };
type ContaId = string & { readonly __brand: 'ContaId' };
type MetaId = string & { readonly __brand: 'MetaId' };

type Historico = {
  tipo: 'aporte' | 'resgate' | 'rendimento';
  data: string;
  valor: number;
  valorAnterior: number;
  valorPosterior: number;
};

type Investment = {
  _id: InvestmentId;
  usuarioId: string;
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: string;
  dataVencimento?: string;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez: LiquidezInvestimento;
  status: StatusInvestimento;
  contaId?: ContaId;
  metaId?: MetaId;
  historico: Historico[];
  createdAt: string;
  updatedAt: string;
};

type InvestmentMetrics = {
  valorAplicado: number;
  valorAtual: number;
  rentabilidadeAbsoluta: number;
  rentabilidadePercentual: number;
  prazoDecorrido: number;
  prazoTotal?: number;
  percentualVencimento?: number;
  rendimentoMedioDiario: number;
  rendimentoMedioMensal: number;
  rendimentoMedioAnual: number;
};

type CreateInvestmentRequest = {
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: string;
  dataVencimento?: string;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez: LiquidezInvestimento;
  contaId?: string;
  metaId?: string;
  criarTransacao?: boolean;
};

type UpdateInvestmentRequest = {
  descricao?: string;
  valorAtual?: number;
  dataVencimento?: string;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez?: Liquidez;
  status?: StatusInvestimento;
};

type RegistrarAporteRequest = {
  data: string;
  valor: number;
  contaId?: string;
};

type RegistrarResgateRequest = {
  dataResgate: string;
  valorBruto: number;
  tipo: 'parcial' | 'total';
  contaId?: string;
};

type RegistrarRendimentoRequest = {
  data: string;
  valor: number;
  tipo: TipoRendimento;
};

type InvestmentFilters = {
  status?: StatusInvestimento;
  tipo?: TipoInvestimento;
  perfilRisco?: PerfilRisco;
};

export function useInvestments(filters?: InvestmentFilters) {
  const queryParams = new URLSearchParams();

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    }
  }

  const queryString = queryParams.toString();
  const endpoint = `/investimentos${queryString ? `?${queryString}` : ''}`;

  return useQuery({
    queryKey: ['investments', filters],
    queryFn: async () => {
      const response = await api.get<{ success: boolean; investimentos: Investment[] }>(endpoint);
      return {
        success: response.data.success,
        data: response.data.investimentos,
      };
    },
  });
}

export function useInvestment(id: string) {
  return useQuery({
    queryKey: ['investment', id],
    queryFn: async () => {
      const response = await api.get<{ success: boolean; investimento: Investment }>(
        `/investimentos/${id}`
      );
      return response.data;
    },
    enabled: !!id,
  });
}

export function useInvestmentMetrics(id: string) {
  return useQuery({
    queryKey: ['investment-metrics', id],
    queryFn: async () => {
      const response = await api.get<{ success: boolean; metricas: InvestmentMetrics }>(
        `/investments/${id}/metricas`
      );
      return response.data;
    },
    enabled: !!id,
  });
}

export function useCreateInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateInvestmentRequest) => {
      const response = await api.post<{
        success: boolean;
        message: string;
        investimento: Investment;
      }>('/investimentos', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
    },
  });
}

export function useUpdateInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateInvestmentRequest }) => {
      const response = await api.put<{
        success: boolean;
        message: string;
        investimento: Investment;
      }>(`/investimentos/${id}`, data);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['investment', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['investment-metrics', variables.id] });
    },
  });
}

export function useDeleteInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete<{ success: boolean; message: string }>(
        `/investimentos/${id}`
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
    },
  });
}

export function useRegistrarAporte() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: RegistrarAporteRequest }) => {
      const response = await api.post<{
        success: boolean;
        message: string;
        investimento: Investment;
        transacao?: unknown;
      }>(`/investimentos/${id}/aportes`, data);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['investment', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['investment-metrics', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useRegistrarResgate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: RegistrarResgateRequest }) => {
      const response = await api.post<{
        success: boolean;
        message: string;
        investimento: Investment;
        transacao?: unknown;
      }>(`/investimentos/${id}/resgates`, data);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['investment', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['investment-metrics', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useRegistrarRendimento() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: RegistrarRendimentoRequest }) => {
      const response = await api.post<{
        success: boolean;
        message: string;
        investimento: Investment;
      }>(`/investimentos/${id}/rendimentos`, data);
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['investment', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['investment-metrics', variables.id] });
    },
  });
}

export function useVincularMeta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ investimentoId, metaId }: { investimentoId: string; metaId: string }) => {
      const response = await api.post<{
        success: boolean;
        message: string;
        investimento: Investment;
        meta: unknown;
      }>(`/investimentos/${investimentoId}/vincular-meta`, { metaId });
      return response.data;
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['investment', variables.investimentoId] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goal', variables.metaId] });
    },
  });
}

export function useDesvincularMeta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (investimentoId: string) => {
      const response = await api.delete<{
        success: boolean;
        message: string;
        investimento: Investment;
      }>(`/investimentos/${investimentoId}/desvincular-meta`);
      return response.data;
    },
    onSuccess: (_result, investimentoId) => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['investment', investimentoId] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}
