import { describe, expect, it } from 'vitest';
import { getPaymentMethodDisplay, normalizePaymentMethod } from './payment-method.utils';

describe('normalizePaymentMethod', () => {
  it('should normalize PIX variations', () => {
    expect(normalizePaymentMethod('PIX')).toBe('pix');
    expect(normalizePaymentMethod('pix')).toBe('pix');
    expect(normalizePaymentMethod('Pix')).toBe('pix');
    expect(normalizePaymentMethod('  pix  ')).toBe('pix');
  });

  it('should normalize credit card variations', () => {
    expect(normalizePaymentMethod('Cartão de Crédito')).toBe('cartao-credito');
    expect(normalizePaymentMethod('Cartao de Credito')).toBe('cartao-credito');
    expect(normalizePaymentMethod('Crédito')).toBe('cartao-credito');
    expect(normalizePaymentMethod('CREDITO')).toBe('cartao-credito');
  });

  it('should normalize debit card variations', () => {
    expect(normalizePaymentMethod('Cartão de Débito')).toBe('cartao-debito');
    expect(normalizePaymentMethod('Cartao de Debito')).toBe('cartao-debito');
    expect(normalizePaymentMethod('Débito')).toBe('cartao-debito');
    expect(normalizePaymentMethod('DEBITO')).toBe('cartao-debito');
  });

  it('should normalize transfer variations', () => {
    expect(normalizePaymentMethod('Transferência')).toBe('transferencia');
    expect(normalizePaymentMethod('Transferencia')).toBe('transferencia');
    expect(normalizePaymentMethod('TED')).toBe('ted');
    expect(normalizePaymentMethod('DOC')).toBe('doc');
  });

  it('should normalize boleto variations', () => {
    expect(normalizePaymentMethod('Boleto')).toBe('boleto');
    expect(normalizePaymentMethod('BOLETO')).toBe('boleto');
    expect(normalizePaymentMethod('boleto bancário')).toBe('boleto');
  });

  it('should normalize cash variations', () => {
    expect(normalizePaymentMethod('Dinheiro')).toBe('dinheiro');
    expect(normalizePaymentMethod('DINHEIRO')).toBe('dinheiro');
    expect(normalizePaymentMethod('  dinheiro  ')).toBe('dinheiro');
  });

  it('should return null for unknown payment methods', () => {
    expect(normalizePaymentMethod('Bitcoin')).toBeNull();
    expect(normalizePaymentMethod('Cheque')).toBeNull();
    expect(normalizePaymentMethod('')).toBeNull();
    expect(normalizePaymentMethod('Unknown Method')).toBeNull();
  });
});

describe('getPaymentMethodDisplay', () => {
  const PAYMENT_METHOD_TEST_CASES: Array<{
    input: string;
    expected: { icon: string; color: string; label: string };
  }> = [
    {
      input: 'PIX',
      expected: { icon: '⚡', color: 'text-cyan-600', label: 'PIX' },
    },
    {
      input: 'Cartão de Crédito',
      expected: {
        icon: '💳',
        color: 'text-purple-600',
        label: 'Cartão de Crédito',
      },
    },
    {
      input: 'Cartão de Débito',
      expected: {
        icon: '💳',
        color: 'text-blue-600',
        label: 'Cartão de Débito',
      },
    },
    {
      input: 'Transferência',
      expected: { icon: '🏦', color: 'text-indigo-600', label: 'Transferência' },
    },
    {
      input: 'TED',
      expected: { icon: '🏦', color: 'text-indigo-600', label: 'TED' },
    },
    {
      input: 'DOC',
      expected: { icon: '🏦', color: 'text-indigo-600', label: 'DOC' },
    },
    {
      input: 'Boleto',
      expected: { icon: '📄', color: 'text-orange-600', label: 'Boleto' },
    },
    {
      input: 'Dinheiro',
      expected: { icon: '💵', color: 'text-green-600', label: 'Dinheiro' },
    },
  ];

  it.each(PAYMENT_METHOD_TEST_CASES)(
    'should return correct display for $input',
    ({ input, expected }) => {
      const result = getPaymentMethodDisplay(input);
      expect(result).toEqual(expected);
    }
  );

  it('should return default display for unknown payment methods', () => {
    const UNKNOWN_METHOD = 'Criptomoeda';
    const result = getPaymentMethodDisplay(UNKNOWN_METHOD);

    expect(result).toEqual({
      icon: '💰',
      color: 'text-gray-600',
      label: UNKNOWN_METHOD,
    });
  });

  it('should handle empty string gracefully', () => {
    const result = getPaymentMethodDisplay('');

    expect(result).toEqual({
      icon: '💰',
      color: 'text-gray-600',
      label: '',
    });
  });

  it('should preserve original label for unknown methods', () => {
    const CUSTOM_METHOD = 'Vale Refeição';
    const result = getPaymentMethodDisplay(CUSTOM_METHOD);

    expect(result.label).toBe(CUSTOM_METHOD);
  });
});
