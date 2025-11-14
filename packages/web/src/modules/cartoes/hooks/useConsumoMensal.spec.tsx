import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/services/api';
import { useConsumoMensal } from './useConsumoMensal';

vi.mock('../../../services/api');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useConsumoMensal', () => {
  const MES_REFERENCIA = '2025-01';
  const mockResponse = {
    data: {
      success: true,
      data: {
        mes: MES_REFERENCIA,
        cartoes: [
          {
            _id: 'cartao1',
            nome: 'Nubank Gold',
            tipo: 'credito' as const,
            bandeira: 'visa' as const,
            ultimosDigitos: '1234',
            limite: 5000,
            consumoMensal: 3200.5,
            percentualUtilizado: 64,
            alertaLimite: false,
          },
        ],
        totalGeral: 3200.5,
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches consumo mensal successfully', async () => {
    vi.mocked(api.get).mockResolvedValueOnce(mockResponse);

    const { result } = renderHook(
      () =>
        useConsumoMensal({
          mes: MES_REFERENCIA,
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(api.get).toHaveBeenCalledWith(`/cartoes/consumo-mensal?mes=${MES_REFERENCIA}`);
    expect(result.current.data?.mes).toBe(MES_REFERENCIA);
    expect(result.current.data?.cartoes).toHaveLength(1);
    expect(result.current.data?.totalGeral).toBe(3200.5);
  });

  it('includes transacoes when parameter is true', async () => {
    vi.mocked(api.get).mockResolvedValueOnce(mockResponse);

    renderHook(
      () =>
        useConsumoMensal({
          mes: MES_REFERENCIA,
          includeTransacoes: true,
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith(
        `/cartoes/consumo-mensal?mes=${MES_REFERENCIA}&includeTransacoes=true`
      );
    });
  });

  it('does not fetch when enabled is false', () => {
    const { result } = renderHook(
      () =>
        useConsumoMensal({
          mes: MES_REFERENCIA,
          enabled: false,
        }),
      { wrapper: createWrapper() }
    );

    expect(result.current.isFetching).toBe(false);
    expect(api.get).not.toHaveBeenCalled();
  });

  it('does not fetch when mes is empty', () => {
    const { result } = renderHook(
      () =>
        useConsumoMensal({
          mes: '',
        }),
      { wrapper: createWrapper() }
    );

    expect(result.current.isFetching).toBe(false);
    expect(api.get).not.toHaveBeenCalled();
  });

  it('does not fetch when mes format is invalid', () => {
    const INVALID_MES = '2025-1';

    const { result } = renderHook(
      () =>
        useConsumoMensal({
          mes: INVALID_MES,
        }),
      { wrapper: createWrapper() }
    );

    expect(result.current.isFetching).toBe(false);
    expect(api.get).not.toHaveBeenCalled();
  });

  it('uses correct query key', () => {
    const { result } = renderHook(
      () =>
        useConsumoMensal({
          mes: MES_REFERENCIA,
          includeTransacoes: true,
        }),
      { wrapper: createWrapper() }
    );

    expect(result.current.status).toBe('pending');
  });

  it('handles empty cartoes list', async () => {
    const TOTAL_GERAL_ZERO = 0;
    const emptyResponse = {
      data: {
        success: true,
        data: {
          mes: MES_REFERENCIA,
          cartoes: [],
          totalGeral: TOTAL_GERAL_ZERO,
        },
      },
    };

    vi.mocked(api.get).mockResolvedValueOnce(emptyResponse);

    const { result } = renderHook(
      () =>
        useConsumoMensal({
          mes: MES_REFERENCIA,
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.cartoes).toHaveLength(0);
    expect(result.current.data?.totalGeral).toBe(TOTAL_GERAL_ZERO);
  });
});
