import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  calculateTransactionHash,
  validateBankStatementImport,
  validateBoletoImport,
  validateCreditCardImport,
  validateJsonDepth,
} from './import.validation';

describe('calculateTransactionHash', () => {
  it('should generate consistent hash for same transaction data', () => {
    const hash1 = calculateTransactionHash('2025-01-01', 'UBER TRIP', 25.5);
    const hash2 = calculateTransactionHash('2025-01-01', 'UBER TRIP', 25.5);

    expect(hash1).toBe(hash2);
  });

  it('should normalize description to lowercase and trim', () => {
    const hash1 = calculateTransactionHash('2025-01-01', 'UBER TRIP  ', 25.5);
    const hash2 = calculateTransactionHash('2025-01-01', '  uber trip', 25.5);

    expect(hash1).toBe(hash2);
  });

  it('should normalize value to 2 decimal places', () => {
    const hash1 = calculateTransactionHash('2025-01-01', 'UBER', 25.5);
    const hash2 = calculateTransactionHash('2025-01-01', 'UBER', 25.5);

    expect(hash1).toBe(hash2);
  });

  it('should generate different hashes for different transactions', () => {
    const hash1 = calculateTransactionHash('2025-01-01', 'UBER', 25.5);
    const hash2 = calculateTransactionHash('2025-01-02', 'UBER', 25.5);
    const hash3 = calculateTransactionHash('2025-01-01', 'IFOOD', 25.5);
    const hash4 = calculateTransactionHash('2025-01-01', 'UBER', 30.0);

    expect(hash1).not.toBe(hash2);
    expect(hash1).not.toBe(hash3);
    expect(hash1).not.toBe(hash4);
  });
});

describe('validateJsonDepth', () => {
  it('should accept shallow objects', () => {
    const obj = { a: 1, b: 2, c: { d: 3 } };

    expect(validateJsonDepth(obj)).toBe(true);
  });

  it('should reject deeply nested objects exceeding max depth', () => {
    const obj: Record<string, unknown> = {};
    let current = obj;

    for (let i = 0; i < 15; i++) {
      current.nested = {};
      current = current.nested as Record<string, unknown>;
    }

    expect(validateJsonDepth(obj)).toBe(false);
  });

  it('should accept arrays within depth limit', () => {
    const obj = {
      items: [
        { id: 1, data: { nested: { value: 'test' } } },
        { id: 2, data: { nested: { value: 'test2' } } },
      ],
    };

    expect(validateJsonDepth(obj)).toBe(true);
  });

  it('should handle null and primitives', () => {
    expect(validateJsonDepth(null)).toBe(true);
    expect(validateJsonDepth(42)).toBe(true);
    expect(validateJsonDepth('string')).toBe(true);
    expect(validateJsonDepth(true)).toBe(true);
  });
});

describe('validateCreditCardImport', () => {
  const VALID_CREDIT_CARD_DATA = {
    cartao: {
      bandeira: 'visa',
      ultimosDigitos: '1234',
      nome: 'Cartão Teste',
      limite: 5000,
      diaVencimento: 10,
      diaFechamento: 5,
    },
    transacoes: [
      {
        data: '2025-01-01',
        descricao: 'Compra Teste',
        valor: 100.0,
      },
    ],
  };

  it('should accept valid credit card data', () => {
    const result = validateCreditCardImport(VALID_CREDIT_CARD_DATA);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.data).toBeDefined();
  });

  it('should reject missing cartao field', () => {
    const data = { ...VALID_CREDIT_CARD_DATA };
    delete (data as Record<string, unknown>).cartao;

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Campo obrigatório ausente: cartao');
  });

  it('should reject invalid bandeira', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      cartao: { ...VALID_CREDIT_CARD_DATA.cartao, bandeira: 'invalid' },
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Bandeira inválida: invalid');
  });

  it('should reject invalid ultimosDigitos format', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      cartao: { ...VALID_CREDIT_CARD_DATA.cartao, ultimosDigitos: '12' },
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('cartao.ultimosDigitos deve ter exatamente 4 dígitos');
  });

  it('should reject empty transacoes array', () => {
    const data = { ...VALID_CREDIT_CARD_DATA, transacoes: [] };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Nenhuma transação encontrada no arquivo');
  });

  it('should reject transaction with invalid date format', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      transacoes: [
        {
          data: 'invalid-date',
          descricao: 'Compra',
          valor: 100,
        },
      ],
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      'transacoes[0].data: formato de data inválido (esperado ISO 8601)'
    );
  });

  it('should reject transaction with future date', () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const data = {
      ...VALID_CREDIT_CARD_DATA,
      transacoes: [
        {
          data: futureDate.toISOString(),
          descricao: 'Compra',
          valor: 100,
        },
      ],
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('transacoes[0].data: data futura não permitida');
  });

  it('should reject transaction with negative valor', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      transacoes: [
        {
          data: '2025-01-01',
          descricao: 'Compra',
          valor: -50,
        },
      ],
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('transacoes[0].valor: deve ser maior que zero');
  });

  it('should reject parcelada transaction without numeroParcelas', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      transacoes: [
        {
          data: '2025-01-01',
          descricao: 'Compra Parcelada',
          valor: 1200,
          parcelada: true,
        },
      ],
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      'transacoes[0].numeroParcelas: obrigatório quando parcelada é true'
    );
  });

  it('should reject numeroParcelas out of range', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      transacoes: [
        {
          data: '2025-01-01',
          descricao: 'Compra',
          valor: 1200,
          parcelada: true,
          numeroParcelas: 150,
        },
      ],
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('transacoes[0].numeroParcelas: deve estar entre 2 e 120');
  });

  it('should reject invalid diaVencimento', () => {
    const data = {
      ...VALID_CREDIT_CARD_DATA,
      cartao: { ...VALID_CREDIT_CARD_DATA.cartao, diaVencimento: 35 },
    };

    const result = validateCreditCardImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('cartao.diaVencimento deve estar entre 1 e 31');
  });
});

describe('validateBankStatementImport', () => {
  const VALID_BANK_STATEMENT_DATA = {
    conta: {
      banco: 'Nubank',
      numeroConta: '12345-6',
      agencia: '0001',
      tipo: 'corrente',
      nome: 'Conta Corrente',
    },
    extrato: {
      dataInicio: '2025-01-01',
      dataFim: '2025-01-31',
      saldoInicial: 1000.0,
      saldoFinal: 1500.0,
    },
    transacoes: [
      {
        data: '2025-01-05',
        descricao: 'Salário',
        valor: 5000.0,
        tipo: 'receita',
      },
    ],
  };

  it('should accept valid bank statement data', () => {
    const result = validateBankStatementImport(VALID_BANK_STATEMENT_DATA);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.data).toBeDefined();
  });

  it('should reject missing conta field', () => {
    const data = { ...VALID_BANK_STATEMENT_DATA };
    delete (data as Record<string, unknown>).conta;

    const result = validateBankStatementImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Campo obrigatório ausente: conta');
  });

  it('should reject invalid tipo de conta', () => {
    const data = {
      ...VALID_BANK_STATEMENT_DATA,
      conta: { ...VALID_BANK_STATEMENT_DATA.conta, tipo: 'invalid' },
    };

    const result = validateBankStatementImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Tipo de conta inválido: invalid');
  });

  it('should reject missing extrato field', () => {
    const data = { ...VALID_BANK_STATEMENT_DATA };
    delete (data as Record<string, unknown>).extrato;

    const result = validateBankStatementImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Campo obrigatório ausente: extrato');
  });

  it('should reject transaction with invalid tipo', () => {
    const data = {
      ...VALID_BANK_STATEMENT_DATA,
      transacoes: [
        {
          data: '2025-01-01',
          descricao: 'Transação',
          valor: 100,
          tipo: 'invalid',
        },
      ],
    };

    const result = validateBankStatementImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('transacoes[0].tipo: tipo inválido (invalid)');
  });

  it('should reject missing saldoInicial', () => {
    const data = {
      ...VALID_BANK_STATEMENT_DATA,
      extrato: {
        ...VALID_BANK_STATEMENT_DATA.extrato,
        saldoInicial: undefined,
      },
    };

    const result = validateBankStatementImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Campo obrigatório ausente: extrato.saldoInicial');
  });
});

describe('validateBoletoImport', () => {
  const VALID_BOLETO_DATA = {
    boletos: [
      {
        codigoBarras: '34191.79001 01043.510047 91020.150008 1 96610000001234',
        valor: 150.0,
        dataVencimento: '2025-02-10',
        descricao: 'Conta de Luz',
        tipo: 'luz',
      },
    ],
  };

  it('should accept valid boleto data', () => {
    const result = validateBoletoImport(VALID_BOLETO_DATA);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.data).toBeDefined();
  });

  it('should reject empty boletos array', () => {
    const data = { boletos: [] };

    const result = validateBoletoImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Nenhum boleto encontrado no arquivo');
  });

  it('should reject boleto with short codigoBarras', () => {
    const data = {
      boletos: [
        {
          codigoBarras: '123',
          valor: 150,
          dataVencimento: '2025-02-10',
          descricao: 'Conta',
        },
      ],
    };

    const result = validateBoletoImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('boletos[0].codigoBarras: deve ter pelo menos 44 dígitos');
  });

  it('should reject boleto with invalid dataPagamento', () => {
    const data = {
      boletos: [
        {
          codigoBarras: '34191.79001 01043.510047 91020.150008 1 96610000001234',
          valor: 150,
          dataVencimento: '2025-02-10',
          descricao: 'Conta',
          dataPagamento: 'invalid-date',
        },
      ],
    };

    const result = validateBoletoImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('boletos[0].dataPagamento: formato de data inválido');
  });

  it('should reject boleto with negative valor', () => {
    const data = {
      boletos: [
        {
          codigoBarras: '34191.79001 01043.510047 91020.150008 1 96610000001234',
          valor: -50,
          dataVencimento: '2025-02-10',
          descricao: 'Conta',
        },
      ],
    };

    const result = validateBoletoImport(data);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('boletos[0].valor: deve ser maior que zero');
  });
});

describe('Property-Based Tests', () => {
  describe('validateCreditCardImport', () => {
    it('should never crash on arbitrary JSON input', () => {
      fc.assert(
        fc.property(fc.anything(), (input) => {
          const result = validateCreditCardImport(input);
          expect(result).toHaveProperty('valid');
          expect(result).toHaveProperty('errors');
        })
      );
    });

    it('should reject negative transaction valores', () => {
      fc.assert(
        fc.property(fc.double({ min: -10000, max: -0.01 }), (valor) => {
          const data = {
            cartao: { bandeira: 'visa', ultimosDigitos: '1234' },
            transacoes: [{ data: '2025-01-01', descricao: 'Test', valor }],
          };
          const result = validateCreditCardImport(data);
          expect(result.valid).toBe(false);
          expect(result.errors.some((e) => e.includes('valor: deve ser maior que zero'))).toBe(
            true
          );
        })
      );
    });

    it('should accept positive transaction valores', () => {
      fc.assert(
        fc.property(fc.double({ min: 0.01, max: 100000 }), (valor) => {
          const data = {
            cartao: { bandeira: 'visa', ultimosDigitos: '1234' },
            fatura: { mes: 1, ano: 2025, dataVencimento: '2025-02-10', valorTotal: valor },
            transacoes: [{ data: '2025-01-01', descricao: 'Valid Transaction', valor }],
          };
          const result = validateCreditCardImport(data);
          // Should not have valor-related errors
          const hasValorError = result.errors.some((e) =>
            e.includes('valor: deve ser maior que zero')
          );
          expect(hasValorError).toBe(false);
        })
      );
    });

    it('should reject invalid bandeiras', () => {
      fc.assert(
        fc.property(
          fc.string().filter((s) => !['visa', 'mastercard', 'elo', 'amex', 'outros'].includes(s)),
          (bandeira) => {
            const data = {
              cartao: { bandeira, ultimosDigitos: '1234' },
              transacoes: [{ data: '2025-01-01', descricao: 'Test', valor: 100 }],
            };
            const result = validateCreditCardImport(data);
            if (bandeira.trim().length > 0) {
              expect(result.valid).toBe(false);
            }
          }
        )
      );
    });
  });

  describe('validateBankStatementImport', () => {
    it('should never crash on arbitrary JSON input', () => {
      fc.assert(
        fc.property(fc.anything(), (input) => {
          const result = validateBankStatementImport(input);
          expect(result).toHaveProperty('valid');
          expect(result).toHaveProperty('errors');
        })
      );
    });

    it('should reject transactions with invalid tipos', () => {
      fc.assert(
        fc.property(
          fc.string().filter((s) => !['receita', 'despesa', 'transferencia'].includes(s)),
          (tipo) => {
            const data = {
              conta: { banco: 'Nubank', numeroConta: '123', tipo: 'corrente' },
              extrato: {
                dataInicio: '2025-01-01',
                dataFim: '2025-01-31',
                saldoInicial: 1000,
                saldoFinal: 1100,
              },
              transacoes: [{ data: '2025-01-01', descricao: 'Test', valor: 100, tipo }],
            };
            const result = validateBankStatementImport(data);
            if (tipo.trim().length > 0) {
              expect(result.valid).toBe(false);
            }
          }
        )
      );
    });
  });

  describe('validateJsonDepth', () => {
    it('should accept objects within depth limit', () => {
      fc.assert(
        fc.property(
          fc.record({
            level1: fc.record({
              level2: fc.record({
                level3: fc.integer(),
              }),
            }),
          }),
          (obj) => {
            expect(validateJsonDepth(obj)).toBe(true);
          }
        )
      );
    });
  });

  describe('calculateTransactionHash', () => {
    it('should be deterministic for any input', () => {
      fc.assert(
        fc.property(fc.date(), fc.string(), fc.double(), (date, desc, valor) => {
          const dateStr = date.toISOString().split('T')[0];
          const hash1 = calculateTransactionHash(dateStr, desc, valor);
          const hash2 = calculateTransactionHash(dateStr, desc, valor);
          expect(hash1).toBe(hash2);
        })
      );
    });

    it('should normalize whitespace in descriptions', () => {
      fc.assert(
        fc.property(
          fc.string().filter((s) => s.trim().length > 0),
          fc.double(),
          (desc, valor) => {
            const dateStr = '2025-01-01';
            const hash1 = calculateTransactionHash(dateStr, `  ${desc}  `, valor);
            const hash2 = calculateTransactionHash(dateStr, desc.trim(), valor);
            expect(hash1).toBe(hash2);
          }
        )
      );
    });
  });
});
