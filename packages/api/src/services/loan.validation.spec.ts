import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import type { EmprestimoId } from '../models/types/branded-ids';
import { canDeleteLoan, validateLoanData } from './loan.validation';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test';

beforeAll(async () => {
  await mongoose.connect(TEST_MONGODB_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await EmprestimoModel.deleteMany({});
  await ParcelaModel.deleteMany({});
});

describe('canDeleteLoan', () => {
  it('should allow deletion when no installments exist', async () => {
    const emprestimo = await EmprestimoModel.create({
      descricao: 'Empréstimo teste',
      valorTotal: 10000,
      taxaJuros: 2,
      dataInicio: new Date('2025-01-01'),
      dataFim: new Date('2026-01-01'),
      numeroParcelas: 12,
      valorParcela: 900,
      usuarioId: '507f1f77bcf86cd799439011',
      status: 'ativo',
    });

    const canDelete = await canDeleteLoan(emprestimo._id);

    expect(canDelete).toBe(true);
  });

  it('should prevent deletion when unpaid installments exist', async () => {
    const emprestimo = await EmprestimoModel.create({
      descricao: 'Empréstimo teste',
      valorTotal: 10000,
      taxaJuros: 2,
      dataInicio: new Date('2025-01-01'),
      dataFim: new Date('2026-01-01'),
      numeroParcelas: 12,
      valorParcela: 900,
      usuarioId: '507f1f77bcf86cd799439011',
      status: 'ativo',
    });

    await ParcelaModel.create({
      numero: 1,
      valor: 900,
      dataVencimento: new Date('2025-02-01'),
      status: 'pendente',
      emprestimoId: emprestimo._id,
    });

    const canDelete = await canDeleteLoan(emprestimo._id);

    expect(canDelete).toBe(false);
  });

  it('should prevent deletion when paid installments exist', async () => {
    const emprestimo = await EmprestimoModel.create({
      descricao: 'Empréstimo teste',
      valorTotal: 10000,
      taxaJuros: 2,
      dataInicio: new Date('2025-01-01'),
      dataFim: new Date('2026-01-01'),
      numeroParcelas: 12,
      valorParcela: 900,
      usuarioId: '507f1f77bcf86cd799439011',
      status: 'ativo',
    });

    await ParcelaModel.create({
      numero: 1,
      valor: 900,
      dataVencimento: new Date('2025-02-01'),
      dataPagamento: new Date('2025-02-01'),
      status: 'paga',
      emprestimoId: emprestimo._id,
    });

    const canDelete = await canDeleteLoan(emprestimo._id);

    expect(canDelete).toBe(false);
  });

  it('should return false for non-existent loan', async () => {
    const canDelete = await canDeleteLoan(
      new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as EmprestimoId
    );

    expect(canDelete).toBe(false);
  });
});

describe('validateLoanData', () => {
  it('should validate correct loan data', () => {
    const result = validateLoanData({
      valorTotal: 10000,
      taxaJuros: 2,
      numeroParcelas: 12,
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject negative total amount', () => {
    const result = validateLoanData({
      valorTotal: -100,
      taxaJuros: 2,
      numeroParcelas: 12,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Valor total deve ser maior que zero');
  });

  it('should reject zero total amount', () => {
    const result = validateLoanData({
      valorTotal: 0,
      taxaJuros: 2,
      numeroParcelas: 12,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Valor total deve ser maior que zero');
  });

  it('should reject negative interest rate', () => {
    const result = validateLoanData({
      valorTotal: 10000,
      taxaJuros: -1,
      numeroParcelas: 12,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Taxa de juros não pode ser negativa');
  });

  it('should reject interest rate above 100%', () => {
    const result = validateLoanData({
      valorTotal: 10000,
      taxaJuros: 101,
      numeroParcelas: 12,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Taxa de juros não pode exceder 100%');
  });

  it('should allow zero interest rate', () => {
    const result = validateLoanData({
      valorTotal: 10000,
      taxaJuros: 0,
      numeroParcelas: 12,
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject zero installments', () => {
    const result = validateLoanData({
      valorTotal: 10000,
      taxaJuros: 2,
      numeroParcelas: 0,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Número de parcelas deve ser no mínimo 1');
  });

  it('should reject installments above 360', () => {
    const result = validateLoanData({
      valorTotal: 10000,
      taxaJuros: 2,
      numeroParcelas: 361,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Número de parcelas não pode exceder 360');
  });

  it('should allow maximum 360 installments', () => {
    const result = validateLoanData({
      valorTotal: 100000,
      taxaJuros: 1,
      numeroParcelas: 360,
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should accumulate multiple errors', () => {
    const result = validateLoanData({
      valorTotal: -100,
      taxaJuros: -5,
      numeroParcelas: 0,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(3);
    expect(result.errors).toContain('Valor total deve ser maior que zero');
    expect(result.errors).toContain('Taxa de juros não pode ser negativa');
    expect(result.errors).toContain('Número de parcelas deve ser no mínimo 1');
  });
});
