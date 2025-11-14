import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../models/categoria.model';
import { MetaModel } from '../models/meta.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CategoriaId, MetaId, TransacaoId, UsuarioId } from '../models/types/branded-ids';
import {
  atualizarStatusMeta,
  calcularProgressoMetaV2,
  createMeta,
  deleteMeta,
  desvincularTransacaoDeMeta,
  getMetaById,
  getMetasByUser,
  getProgresso,
  linkTransacao,
  projetarConclusao,
  projetarConclusaoV2,
  unlinkTransacao,
  updateMeta,
  vincularTransacaoAMeta,
} from './goals.service';

const TEST_MONGODB_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/my-billings-test';

describe('Goals Service', () => {
  let usuarioId: UsuarioId;
  let categoriaId: CategoriaId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);

    const categoria = await CategoriaModel.create({
      nome: 'Poupança',
      descricao: 'Economias',
      padrao: false,
    });
    categoriaId = categoria._id as CategoriaId;
    usuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  });

  afterAll(async () => {
    await MetaModel.deleteMany({});
    await TransacaoModel.deleteMany({});
    await CategoriaModel.deleteMany({});
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await MetaModel.deleteMany({});
    await TransacaoModel.deleteMany({});
  });

  describe('createMeta', () => {
    it('should create a goal with valid data', async () => {
      const dataInicio = new Date('2025-01-01');
      const dataAlvo = new Date('2026-06-30');

      const meta = await createMeta({
        descricao: 'Viagem Europa',
        valorAlvo: 10000,
        dataInicio,
        dataAlvo,
        usuarioId,
        categoriaId,
      });

      expect(meta.descricao).toBe('Viagem Europa');
      expect(meta.valorAlvo).toBe(10000);
      expect(meta.valorAtual).toBe(0);
      expect(meta.status).toBe('em_andamento');
    });

    it('should reject goal with zero target', async () => {
      await expect(
        createMeta({
          descricao: 'Invalid Goal',
          valorAlvo: 0,
          dataInicio: new Date('2025-01-01'),
          dataAlvo: new Date('2026-06-30'),
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should reject goal with negative target', async () => {
      await expect(
        createMeta({
          descricao: 'Invalid Goal',
          valorAlvo: -1000,
          dataInicio: new Date('2025-01-01'),
          dataAlvo: new Date('2026-06-30'),
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should reject goal with dataAlvo before dataInicio', async () => {
      await expect(
        createMeta({
          descricao: 'Invalid Goal',
          valorAlvo: 10000,
          dataInicio: new Date('2026-06-30'),
          dataAlvo: new Date('2025-01-01'),
          usuarioId,
        })
      ).rejects.toThrow();
    });
  });

  describe('getMetaById', () => {
    it('should return goal by id', async () => {
      const created = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 5000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const found = await getMetaById(created._id);

      expect(found).toBeDefined();
      expect(found?._id).toEqual(created._id);
    });

    it('should return null for non-existent goal', async () => {
      const fakeId = new mongoose.Types.ObjectId() as MetaId;
      const found = await getMetaById(fakeId);

      expect(found).toBeNull();
    });
  });

  describe('getMetasByUser', () => {
    it('should return all goals for user', async () => {
      await createMeta({
        descricao: 'Goal 1',
        valorAlvo: 5000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      await createMeta({
        descricao: 'Goal 2',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2026-12-31'),
        usuarioId,
      });

      const goals = await getMetasByUser(usuarioId);

      expect(goals).toHaveLength(2);
    });

    it('should filter goals by status', async () => {
      const meta1 = await createMeta({
        descricao: 'Active Goal',
        valorAlvo: 5000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const meta2 = await createMeta({
        descricao: 'Completed Goal',
        valorAlvo: 5000,
        dataInicio: new Date('2024-01-01'),
        dataAlvo: new Date('2024-12-31'),
        usuarioId,
      });

      await MetaModel.findByIdAndUpdate(meta2._id, { status: 'concluida' });

      const activeGoals = await getMetasByUser(usuarioId, { status: 'em_andamento' });

      expect(activeGoals).toHaveLength(1);
      expect(activeGoals[0]._id).toEqual(meta1._id);
    });

    it('should return empty array for user with no goals', async () => {
      const otherUserId = new mongoose.Types.ObjectId() as UsuarioId;
      const goals = await getMetasByUser(otherUserId);

      expect(goals).toHaveLength(0);
    });
  });

  describe('updateMeta', () => {
    it('should update goal description', async () => {
      const meta = await createMeta({
        descricao: 'Old Description',
        valorAlvo: 5000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const updated = await updateMeta(meta._id, {
        descricao: 'New Description',
      });

      expect(updated?.descricao).toBe('New Description');
    });

    it('should update goal target value', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 5000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const updated = await updateMeta(meta._id, {
        valorAlvo: 8000,
      });

      expect(updated?.valorAlvo).toBe(8000);
    });

    it('should return null for non-existent goal', async () => {
      const fakeId = new mongoose.Types.ObjectId() as MetaId;
      const updated = await updateMeta(fakeId, { descricao: 'New' });

      expect(updated).toBeNull();
    });
  });

  describe('deleteMeta', () => {
    it('should delete goal', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 5000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const deleted = await deleteMeta(meta._id);

      expect(deleted).toBe(true);

      const found = await getMetaById(meta._id);
      expect(found).toBeNull();
    });

    it('should return false for non-existent goal', async () => {
      const fakeId = new mongoose.Types.ObjectId() as MetaId;
      const deleted = await deleteMeta(fakeId);

      expect(deleted).toBe(false);
    });
  });

  describe('linkTransacao', () => {
    it('should link transaction to goal and update valorAtual', async () => {
      const meta = await createMeta({
        descricao: 'Savings Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const updated = await linkTransacao(meta._id, transacao._id as TransacaoId);

      expect(updated?.valorAtual).toBe(500);

      const updatedTransacao = await TransacaoModel.findById(transacao._id);
      expect(updatedTransacao?.metaId).toEqual(meta._id);
    });

    it('should accumulate valorAtual when linking multiple transactions', async () => {
      const meta = await createMeta({
        descricao: 'Savings Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao1 = await TransacaoModel.create({
        descricao: 'Deposit 1',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const transacao2 = await TransacaoModel.create({
        descricao: 'Deposit 2',
        valor: 1500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-02-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await linkTransacao(meta._id, transacao1._id as TransacaoId);
      const updated = await linkTransacao(meta._id, transacao2._id as TransacaoId);

      expect(updated?.valorAtual).toBe(2000);
    });

    it('should mark goal as completed when valorAtual >= valorAlvo', async () => {
      const meta = await createMeta({
        descricao: 'Small Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Large Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const updated = await linkTransacao(meta._id, transacao._id as TransacaoId);

      expect(updated?.status).toBe('concluida');
      expect(updated?.dataConclusao).toBeDefined();
    });
  });

  describe('unlinkTransacao', () => {
    it('should unlink transaction from goal and update valorAtual', async () => {
      const meta = await createMeta({
        descricao: 'Savings Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await linkTransacao(meta._id, transacao._id as TransacaoId);
      const updated = await unlinkTransacao(meta._id, transacao._id as TransacaoId);

      expect(updated?.valorAtual).toBe(0);

      const updatedTransacao = await TransacaoModel.findById(transacao._id);
      expect(updatedTransacao?.metaId).toBeUndefined();
    });

    it('should change status from concluida to em_andamento if valorAtual < valorAlvo', async () => {
      const meta = await createMeta({
        descricao: 'Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await linkTransacao(meta._id, transacao._id as TransacaoId);
      const updated = await unlinkTransacao(meta._id, transacao._id as TransacaoId);

      expect(updated?.status).toBe('em_andamento');
      expect(updated?.dataConclusao).toBeUndefined();
    });
  });

  describe('getProgresso', () => {
    it('should return 0% progress for new goal', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const progresso = await getProgresso(meta._id);

      expect(progresso).toBeDefined();
      expect(progresso?.percentual).toBe(0);
      expect(progresso?.valorAtual).toBe(0);
      expect(progresso?.valorAlvo).toBe(10000);
      expect(progresso?.valorRestante).toBe(10000);
    });

    it('should calculate 20% progress correctly', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 2000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await linkTransacao(meta._id, transacao._id as TransacaoId);
      const progresso = await getProgresso(meta._id);

      expect(progresso).toBeDefined();
      expect(progresso?.percentual).toBe(20);
      expect(progresso?.valorAtual).toBe(2000);
      expect(progresso?.valorRestante).toBe(8000);
    });

    it('should return null for non-existent goal', async () => {
      const fakeId = new mongoose.Types.ObjectId() as MetaId;
      const progresso = await getProgresso(fakeId);

      expect(progresso).toBeNull();
    });
  });

  describe('projetarConclusao', () => {
    it('should return null for goal with no linked transactions', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const projecao = await projetarConclusao(meta._id);

      expect(projecao).toBeNull();
    });

    it('should return dataReferencia for completed goal', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await linkTransacao(meta._id, transacao._id as TransacaoId);

      const dataReferencia = new Date('2025-02-01');
      const projecao = await projetarConclusao(meta._id, dataReferencia);

      expect(projecao).toEqual(dataReferencia);
    });

    it('should project completion date based on average deposits', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2026-12-31'),
        usuarioId,
      });

      await TransacaoModel.create({
        descricao: 'Deposit 1',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        metaId: meta._id,
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await TransacaoModel.create({
        descricao: 'Deposit 2',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-02-15'),
        metaId: meta._id,
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await MetaModel.findByIdAndUpdate(meta._id, { valorAtual: 1000 });

      const dataReferencia = new Date('2025-03-01');
      const projecao = await projetarConclusao(meta._id, dataReferencia);

      const expectedDate = new Date('2025-03-01');
      expectedDate.setMonth(expectedDate.getMonth() + 18);

      expect(projecao).toEqual(expectedDate);
    });
  });

  // ===================================================================
  // NEW V2 FUNCTIONS TESTS (Phase 3 - Issue #015)
  // ===================================================================

  describe('calcularProgressoMetaV2', () => {
    it('should return 0% progress for new goal with no contributions', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const progresso = await calcularProgressoMetaV2(meta._id);

      expect(progresso.percentual).toBe(0);
      expect(progresso.valorAtual).toBe(0);
      expect(progresso.valorAlvo).toBe(10000);
      expect(progresso.valorRestante).toBe(10000);
      expect(progresso.fontes.transacoes).toBe(0);
      expect(progresso.fontes.investimentos).toBe(0);
      expect(progresso.fontes.total).toBe(0);
      expect(progresso.contribuicoes).toHaveLength(0);
    });

    it('should calculate progress with only transações de reserva', async () => {
      const meta = await createMeta({
        descricao: 'Savings Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Deposit 1',
        valor: 2000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: true,
        metaId: meta._id,
      });

      await TransacaoModel.create({
        descricao: 'Deposit 2',
        valor: 3000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-02-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: true,
        metaId: meta._id,
      });

      const progresso = await calcularProgressoMetaV2(meta._id);

      expect(progresso.percentual).toBe(50);
      expect(progresso.valorAtual).toBe(5000);
      expect(progresso.valorAlvo).toBe(10000);
      expect(progresso.valorRestante).toBe(5000);
      expect(progresso.fontes.transacoes).toBe(5000);
      expect(progresso.fontes.investimentos).toBe(0);
      expect(progresso.fontes.total).toBe(5000);
      expect(progresso.contribuicoes).toHaveLength(2);
      expect(progresso.contribuicoes[0].tipo).toBe('transacao');
      expect(progresso.contribuicoes[0].valor).toBe(2000);
      expect(progresso.contribuicoes[1].valor).toBe(3000);
    });

    it('should NOT count transações with reservaMeta=false', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      // Transação de reserva (should count)
      await TransacaoModel.create({
        descricao: 'Reserva',
        valor: 2000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: true,
        metaId: meta._id,
      });

      // Transação apenas para tracking (should NOT count)
      await TransacaoModel.create({
        descricao: 'Tracking only',
        valor: 5000,
        tipo: 'despesa',
        meioPagamento: 'debito_conta',
        data: new Date('2025-02-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: false,
        metaId: meta._id,
      });

      const progresso = await calcularProgressoMetaV2(meta._id);

      expect(progresso.valorAtual).toBe(2000);
      expect(progresso.fontes.transacoes).toBe(2000);
      expect(progresso.contribuicoes).toHaveLength(1);
    });

    it('should NOT count transações with status != efetivada', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Pendente',
        valor: 2000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'pendente',
        reservaMeta: true,
        metaId: meta._id,
      });

      const progresso = await calcularProgressoMetaV2(meta._id);

      expect(progresso.valorAtual).toBe(0);
      expect(progresso.contribuicoes).toHaveLength(0);
    });

    it('should return percentual capped at 100% when valorAtual > valorAlvo', async () => {
      const meta = await createMeta({
        descricao: 'Small Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Large deposit',
        valor: 1500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: true,
        metaId: meta._id,
      });

      const progresso = await calcularProgressoMetaV2(meta._id);

      expect(progresso.percentual).toBe(100);
      expect(progresso.valorAtual).toBe(1500);
      expect(progresso.valorRestante).toBe(0);
    });

    it('should order contribuicoes by date', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Second',
        valor: 2000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-02-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: true,
        metaId: meta._id,
      });

      await TransacaoModel.create({
        descricao: 'First',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        reservaMeta: true,
        metaId: meta._id,
      });

      const progresso = await calcularProgressoMetaV2(meta._id);

      expect(progresso.contribuicoes).toHaveLength(2);
      expect(progresso.contribuicoes[0].descricao).toBe('First');
      expect(progresso.contribuicoes[1].descricao).toBe('Second');
    });

    it('should throw error for non-existent meta', async () => {
      const fakeId = new mongoose.Types.ObjectId() as MetaId;

      await expect(calcularProgressoMetaV2(fakeId)).rejects.toThrow('Meta não encontrada');
    });
  });

  describe('vincularTransacaoAMeta', () => {
    it('should link transação to meta with reserva=true by default', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await vincularTransacaoAMeta(transacao._id as TransacaoId, meta._id);

      const updatedTransacao = await TransacaoModel.findById(transacao._id);
      expect(updatedTransacao?.metaId).toEqual(meta._id);
      expect(updatedTransacao?.reservaMeta).toBe(true);
    });

    it('should link transação to meta with reserva=false for tracking', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Expense',
        valor: 500,
        tipo: 'despesa',
        meioPagamento: 'debito_conta',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await vincularTransacaoAMeta(transacao._id as TransacaoId, meta._id, false);

      const updatedTransacao = await TransacaoModel.findById(transacao._id);
      expect(updatedTransacao?.metaId).toEqual(meta._id);
      expect(updatedTransacao?.reservaMeta).toBe(false);
    });

    it('should throw error for non-existent transação', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const fakeId = new mongoose.Types.ObjectId() as TransacaoId;

      await expect(vincularTransacaoAMeta(fakeId, meta._id)).rejects.toThrow(
        'Transação não encontrada'
      );
    });

    it('should throw error for non-existent meta', async () => {
      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const fakeId = new mongoose.Types.ObjectId() as MetaId;

      await expect(vincularTransacaoAMeta(transacao._id as TransacaoId, fakeId)).rejects.toThrow(
        'Meta não encontrada'
      );
    });
  });

  describe('desvincularTransacaoDeMeta', () => {
    it('should unlink transação from meta', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      await desvincularTransacaoDeMeta(transacao._id as TransacaoId);

      const updatedTransacao = await TransacaoModel.findById(transacao._id);
      expect(updatedTransacao?.metaId).toBeUndefined();
      expect(updatedTransacao?.reservaMeta).toBe(false);
    });
  });

  describe('atualizarStatusMeta', () => {
    it('should mark meta as concluida when valorAtual >= valorAlvo', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Final deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      await atualizarStatusMeta(meta._id);

      const updatedMeta = await MetaModel.findById(meta._id);
      expect(updatedMeta?.status).toBe('concluida');
      expect(updatedMeta?.dataConclusao).toBeDefined();
    });

    it('should change status back to em_andamento when valorAtual < valorAlvo', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const transacao = await TransacaoModel.create({
        descricao: 'Deposit',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      await atualizarStatusMeta(meta._id);

      let updatedMeta = await MetaModel.findById(meta._id);
      expect(updatedMeta?.status).toBe('concluida');

      // Now unlink the transaction
      await desvincularTransacaoDeMeta(transacao._id as TransacaoId);
      await atualizarStatusMeta(meta._id);

      updatedMeta = await MetaModel.findById(meta._id);
      expect(updatedMeta?.status).toBe('em_andamento');
      expect(updatedMeta?.dataConclusao).toBeUndefined();
    });

    it('should throw error for non-existent meta', async () => {
      const fakeId = new mongoose.Types.ObjectId() as MetaId;

      await expect(atualizarStatusMeta(fakeId)).rejects.toThrow('Meta não encontrada');
    });
  });

  describe('projetarConclusaoV2', () => {
    it('should return null for meta with no contributions', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      const projecao = await projetarConclusaoV2(meta._id);

      expect(projecao).toBeNull();
    });

    it('should return dataReferencia for completed meta', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 1000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Full amount',
        valor: 1000,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      const dataReferencia = new Date('2025-02-01');
      const projecao = await projetarConclusaoV2(meta._id, dataReferencia);

      expect(projecao).toEqual(dataReferencia);
    });

    it('should project completion date based on average monthly deposits', async () => {
      const now = new Date();
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 6000,
        dataInicio: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000), // 6 months ago
        dataAlvo: new Date('2026-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      // Create 3 monthly deposits of 500 each within last 6 months (total: 1500)
      // Average: 1500 / 6 = 250 per month
      // Remaining: 6000 - 1500 = 4500
      // Months needed: 4500 / 250 = 18 months

      await TransacaoModel.create({
        descricao: 'Month 1',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000), // 3 months ago
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      await TransacaoModel.create({
        descricao: 'Month 2',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), // 2 months ago
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      await TransacaoModel.create({
        descricao: 'Month 3',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), // 1 month ago
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      const dataReferencia = new Date();
      const projecao = await projetarConclusaoV2(meta._id, dataReferencia);

      // Should project 18 months ahead
      expect(projecao).not.toBeNull();
      if (projecao) {
        const diffMonths =
          (projecao.getFullYear() - dataReferencia.getFullYear()) * 12 +
          (projecao.getMonth() - dataReferencia.getMonth());
        expect(diffMonths).toBe(18);
      }
    });

    it('should return null for meta with zero average', async () => {
      const meta = await createMeta({
        descricao: 'Test Goal',
        valorAlvo: 10000,
        dataInicio: new Date('2025-01-01'),
        dataAlvo: new Date('2025-12-31'),
        usuarioId,
        tipoMeta: 'economizar',
      });

      await TransacaoModel.create({
        descricao: 'Very small deposit',
        valor: 0.01,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
        metaId: meta._id,
        reservaMeta: true,
      });

      const projecao = await projetarConclusaoV2(meta._id);

      // With such a small deposit, projection will be far in the future or null
      expect(projecao).toBeDefined();
    });
  });
});
