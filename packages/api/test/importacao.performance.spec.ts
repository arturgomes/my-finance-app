import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../src/models/categoria.model';
import type { UsuarioId } from '../src/models/types/branded-ids';
import { UsuarioModel } from '../src/models/usuario.model';
import { processCreditCardImport } from '../src/services/importacao.service';
import { clearDatabase, setupTestDatabase, teardownTestDatabase } from './setup';

describe('Import Performance Tests', () => {
  let usuarioId: UsuarioId;

  beforeAll(async () => {
    await setupTestDatabase();

    // Create test user
    const usuario = await UsuarioModel.create({
      nome: 'Performance Test User',
      email: 'perf-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;

    // Create test categories
    await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Categoria de alimentação',
      usuarioId,
    });
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    // Recreate user and category after each test
    await UsuarioModel.create({
      _id: usuarioId,
      nome: 'Performance Test User',
      email: 'perf-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });

    await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Categoria de alimentação',
      usuarioId,
    });
  });

  it('should import 1000 transactions in less than 10 seconds', async () => {
    const NUM_TRANSACTIONS = 1000;
    const MAX_TIME_MS = 10000;

    const transactions = Array.from({ length: NUM_TRANSACTIONS }, (_, i) => ({
      data: '2025-01-01',
      descricao: `Transaction ${i}`,
      valor: 10 + i,
    }));

    const data = {
      cartao: {
        bandeira: 'visa',
        ultimosDigitos: '1234',
        nome: 'Cartão Teste Performance',
        limite: 50000,
        diaVencimento: 10,
        diaFechamento: 5,
      },
      fatura: {
        mes: 1,
        ano: 2025,
        dataVencimento: '2025-02-10',
        valorTotal: transactions.reduce((sum, t) => sum + t.valor, 0),
      },
      transacoes: transactions,
    };

    const startTime = Date.now();
    const result = await processCreditCardImport(data, 'performance-test.json', usuarioId);
    const duration = Date.now() - startTime;

    expect(result.success).toBe(true);
    expect(duration).toBeLessThan(MAX_TIME_MS);
    console.log(`✓ Imported ${NUM_TRANSACTIONS} transactions in ${duration}ms`);
  }, 15000);

  it('should handle duplicate detection efficiently with 1000 existing transactions', async () => {
    const NUM_EXISTING = 1000;
    const NUM_NEW = 100;
    const MAX_TIME_MS = 5000;

    // Create initial import
    const existingTransactions = Array.from({ length: NUM_EXISTING }, (_, i) => ({
      data: '2025-01-01',
      descricao: `Existing ${i}`,
      valor: 10 + i,
    }));

    await processCreditCardImport(
      {
        cartao: {
          bandeira: 'mastercard',
          ultimosDigitos: '5678',
          nome: 'Cartão Duplicatas',
          limite: 50000,
        },
        fatura: { mes: 1, ano: 2025, dataVencimento: '2025-02-10', valorTotal: 10000 },
        transacoes: existingTransactions,
      },
      'existing.json',
      usuarioId
    );

    // Try to import some duplicates + new ones
    const newTransactions = [
      ...existingTransactions.slice(0, 50), // 50 duplicates
      ...Array.from({ length: NUM_NEW }, (_, i) => ({
        data: '2025-01-02',
        descricao: `New ${i}`,
        valor: 20 + i,
      })),
    ];

    const startTime = Date.now();
    const result = await processCreditCardImport(
      {
        cartao: {
          bandeira: 'mastercard',
          ultimosDigitos: '5678',
        },
        fatura: { mes: 1, ano: 2025, dataVencimento: '2025-02-10', valorTotal: 5000 },
        transacoes: newTransactions,
      },
      'duplicates.json',
      usuarioId
    );
    const duration = Date.now() - startTime;

    expect(result.success).toBe(true);
    expect(duration).toBeLessThan(MAX_TIME_MS);
    console.log(
      `✓ Processed ${newTransactions.length} transactions (with duplicate detection) in ${duration}ms`
    );
  }, 25000);
});
