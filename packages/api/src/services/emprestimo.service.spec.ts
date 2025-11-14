import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../models/categoria.model';
import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import { TransacaoModel } from '../models/transacao.model';
import type { UsuarioId } from '../models/types/branded-ids';
import { UsuarioModel } from '../models/usuario.model';
import {
  createLoan,
  deleteLoan,
  getInstallmentsByLoan,
  getLoanById,
  getLoansByUser,
  payInstallment,
  updateLoan,
} from './emprestimo.service';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test';

describe('Emprestimo Service', () => {
  let usuarioId: UsuarioId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'loan-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;

    await CategoriaModel.create({
      nome: 'Empréstimos',
      descricao: 'Pagamentos de parcelas de empréstimos',
      padrao: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await EmprestimoModel.deleteMany({});
    await ParcelaModel.deleteMany({});
    await TransacaoModel.deleteMany({});
  });

  describe('createLoan', () => {
    it('should create loan with installments', async () => {
      const loanData = {
        descricao: 'Empréstimo pessoal',
        valorTotal: 12000,
        taxaJuros: 2,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 12,
        usuarioId,
      };

      const emprestimo = await createLoan(loanData);

      expect(emprestimo.descricao).toBe('Empréstimo pessoal');
      expect(emprestimo.valorTotal).toBe(12000);
      expect(emprestimo.taxaJuros).toBe(2);
      expect(emprestimo.numeroParcelas).toBe(12);
      expect(emprestimo.status).toBe('ativo');

      const parcelas = await ParcelaModel.find({ emprestimoId: emprestimo._id });
      expect(parcelas).toHaveLength(12);
      expect(parcelas[0].numero).toBe(1);
      expect(parcelas[11].numero).toBe(12);
    });

    it('should reject invalid loan data', async () => {
      const loanData = {
        descricao: 'Empréstimo inválido',
        valorTotal: -100,
        taxaJuros: 2,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 12,
        usuarioId,
      };

      await expect(createLoan(loanData)).rejects.toThrow('Valor total deve ser maior que zero');
    });

    it('should create loan with zero interest', async () => {
      const loanData = {
        descricao: 'Empréstimo sem juros',
        valorTotal: 12000,
        taxaJuros: 0,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 12,
        usuarioId,
      };

      const emprestimo = await createLoan(loanData);

      expect(emprestimo.taxaJuros).toBe(0);
      expect(emprestimo.valorParcela).toBe(1000);
    });
  });

  describe('getLoanById', () => {
    it('should return loan by id', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      const found = await getLoanById(created._id);

      expect(found).not.toBeNull();
      expect(found?.descricao).toBe('Teste');
    });

    it('should return null for non-existent id', async () => {
      const found = await getLoanById('507f1f77bcf86cd799439099' as any);

      expect(found).toBeNull();
    });
  });

  describe('getLoansByUser', () => {
    it('should return all loans for user', async () => {
      await createLoan({
        descricao: 'Empréstimo 1',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      await createLoan({
        descricao: 'Empréstimo 2',
        valorTotal: 5000,
        taxaJuros: 2,
        dataInicio: new Date('2025-02-01'),
        numeroParcelas: 6,
        usuarioId,
      });

      const loans = await getLoansByUser(usuarioId);

      expect(loans).toHaveLength(2);
    });

    it('should filter by status', async () => {
      await createLoan({
        descricao: 'Empréstimo ativo',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      const loan2 = await createLoan({
        descricao: 'Empréstimo quitado',
        valorTotal: 5000,
        taxaJuros: 2,
        dataInicio: new Date('2025-02-01'),
        numeroParcelas: 6,
        usuarioId,
      });

      await EmprestimoModel.findByIdAndUpdate(loan2._id, { status: 'quitado' });

      const activeLoans = await getLoansByUser(usuarioId, { status: 'ativo' });

      expect(activeLoans).toHaveLength(1);
      expect(activeLoans[0].descricao).toBe('Empréstimo ativo');
    });
  });

  describe('updateLoan', () => {
    it('should update loan description', async () => {
      const created = await createLoan({
        descricao: 'Descrição antiga',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      const updated = await updateLoan(created._id, { descricao: 'Descrição nova' });

      expect(updated?.descricao).toBe('Descrição nova');
    });

    it('should update loan status', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      const updated = await updateLoan(created._id, { status: 'quitado' });

      expect(updated?.status).toBe('quitado');
    });
  });

  describe('deleteLoan', () => {
    it('should delete loan without installments', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      await ParcelaModel.deleteMany({ emprestimoId: created._id });

      const deleted = await deleteLoan(created._id, usuarioId);

      expect(deleted).toBe(true);

      const found = await getLoanById(created._id);
      expect(found).toBeNull();
    });

    it('should not delete loan with installments', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 10000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 10,
        usuarioId,
      });

      await expect(deleteLoan(created._id, usuarioId)).rejects.toThrow(
        'Não é possível deletar empréstimo com parcelas associadas'
      );
    });

    it('should return false for non-existent loan', async () => {
      const deleted = await deleteLoan('507f1f77bcf86cd799439099' as any, usuarioId);

      expect(deleted).toBe(false);
    });
  });

  describe('getInstallmentsByLoan', () => {
    it('should return all installments for loan', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 12000,
        taxaJuros: 2,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 12,
        usuarioId,
      });

      const installments = await getInstallmentsByLoan(created._id);

      expect(installments).toHaveLength(12);
      expect(installments[0].numero).toBe(1);
      expect(installments[11].numero).toBe(12);
    });
  });

  describe('payInstallment', () => {
    it('should pay installment and create transaction', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 3000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 3,
        usuarioId,
      });

      const installments = await getInstallmentsByLoan(created._id);
      const firstInstallment = installments[0];

      const result = await payInstallment({ parcelaId: firstInstallment._id.toString() });

      expect(result.parcela.status).toBe('paga');
      expect(result.parcela.dataPagamento).toBeDefined();
      expect(result.parcela.transacaoId).toBeDefined();
      expect(result.transacao).toBeDefined();
      expect(result.transacao.tipo).toBe('despesa');
      expect(result.transacao.descricao).toContain('Parcela 1/3');
      expect(result.transacao.valor).toBe(firstInstallment.valor);
    });

    it('should create transaction with dinheiro when no conta', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 3000,
        taxaJuros: 0,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 3,
        usuarioId,
      });

      const installments = await getInstallmentsByLoan(created._id);
      const firstInstallment = installments[0];

      const result = await payInstallment({ parcelaId: firstInstallment._id.toString() });

      expect(result.transacao.meioPagamento).toBe('dinheiro');
      expect(result.transacao.contaId).toBeUndefined();
    });

    it('should mark loan as quitado when all installments are paid', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 3000,
        taxaJuros: 0,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 3,
        usuarioId,
      });

      const installments = await getInstallmentsByLoan(created._id);

      for (const installment of installments) {
        await payInstallment({ parcelaId: installment._id.toString() });
      }

      const loan = await getLoanById(created._id);
      expect(loan?.status).toBe('quitado');
    });

    it('should reject paying already paid installment', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 3000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 3,
        usuarioId,
      });

      const installments = await getInstallmentsByLoan(created._id);
      const firstInstallment = installments[0];

      await payInstallment({ parcelaId: firstInstallment._id.toString() });

      await expect(payInstallment({ parcelaId: firstInstallment._id.toString() })).rejects.toThrow(
        'Parcela já foi paga'
      );
    });

    it('should block payment if transacaoId already exists', async () => {
      const created = await createLoan({
        descricao: 'Teste',
        valorTotal: 3000,
        taxaJuros: 1,
        dataInicio: new Date('2025-01-01'),
        numeroParcelas: 3,
        usuarioId,
      });

      const installments = await getInstallmentsByLoan(created._id);
      const firstInstallment = installments[0];

      const categoria = await CategoriaModel.findOne({ nome: 'Empréstimos' });
      const transacao = await TransacaoModel.create({
        descricao: 'Transação manual',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId: categoria!._id,
        usuarioId,
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
        status: 'efetivada',
      });

      await ParcelaModel.findByIdAndUpdate(firstInstallment._id, {
        transacaoId: transacao._id,
      });

      await expect(payInstallment({ parcelaId: firstInstallment._id.toString() })).rejects.toThrow(
        'Parcela já possui transação associada'
      );
    });
  });
});
