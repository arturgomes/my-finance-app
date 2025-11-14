import type { CartaoConsumo } from '@my-billings/shared';
import { describe, expect, it } from 'vitest';
import { CartaoTransactionDetails } from './CartaoTransactionDetails';

describe('CartaoTransactionDetails', () => {
  const mockCartao: CartaoConsumo = {
    _id: 'cartao1',
    nome: 'Nubank Gold',
    tipo: 'credito',
    bandeira: 'visa',
    ultimosDigitos: '1234',
    limite: 5000,
    consumoMensal: 2500,
    percentualUtilizado: 50,
    alertaLimite: false,
    transacoes: [
      {
        _id: 'trans1',
        descricao: 'Supermercado',
        valor: 150.5,
        data: '2025-01-15T10:00:00Z',
        categoriaId: 'cat1',
        status: 'efetivada',
      },
    ],
  };

  const mockOnClose = () => {};

  it('returns null when cartao is null', () => {
    const result = CartaoTransactionDetails({
      cartao: null,
      isOpen: true,
      onClose: mockOnClose,
    });

    expect(result).toBeNull();
  });

  it('is a valid React component', () => {
    expect(typeof CartaoTransactionDetails).toBe('function');
  });

  it('accepts required props', () => {
    const props = {
      cartao: mockCartao,
      isOpen: true,
      onClose: mockOnClose,
    };

    expect(() => CartaoTransactionDetails(props)).not.toThrow();
  });
});
