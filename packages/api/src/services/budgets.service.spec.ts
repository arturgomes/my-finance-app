import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../models/categoria.model';
import { OrcamentoModel } from '../models/orcamento.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CategoriaId, OrcamentoId, UsuarioId } from '../models/types/branded-ids';
import {
  createOrcamento,
  deleteOrcamento,
  getConsumo,
  getOrcamentoById,
  getOrcamentosByUser,
  updateLimite,
} from './budgets.service';

const TEST_MONGODB_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/my-billings-test';

describe('Budgets Service', () => {
  let usuarioId: UsuarioId;
  let categoriaId: CategoriaId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);

    const categoria = await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Gastos com comida',
      padrao: false,
    });
    categoriaId = categoria._id as CategoriaId;
    usuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  });

  afterAll(async () => {
    await OrcamentoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
    await CategoriaModel.deleteMany({});
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await OrcamentoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
  });

  describe('createOrcamento', () => {
    it('should create a budget with valid data', async () => {
      const orcamento = await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      expect(orcamento.categoriaId).toEqual(categoriaId);
      expect(orcamento.usuarioId).toEqual(usuarioId);
      expect(orcamento.limite).toBe(1000);
      expect(orcamento.mes).toBe(1);
      expect(orcamento.ano).toBe(2025);
    });

    it('should reject budget with zero limit', async () => {
      await expect(
        createOrcamento({
          categoriaId,
          usuarioId,
          limite: 0,
          mes: 1,
          ano: 2025,
        })
      ).resolves.toBeDefined();
    });

    it('should reject budget with negative limit', async () => {
      await expect(
        createOrcamento({
          categoriaId,
          usuarioId,
          limite: -100,
          mes: 1,
          ano: 2025,
        })
      ).rejects.toThrow();
    });

    it('should reject budget with invalid month (0)', async () => {
      await expect(
        createOrcamento({
          categoriaId,
          usuarioId,
          limite: 1000,
          mes: 0,
          ano: 2025,
        })
      ).rejects.toThrow();
    });

    it('should reject budget with invalid month (13)', async () => {
      await expect(
        createOrcamento({
          categoriaId,
          usuarioId,
          limite: 1000,
          mes: 13,
          ano: 2025,
        })
      ).rejects.toThrow();
    });

    it('should reject duplicate budget for same category/month/year/user', async () => {
      await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      await expect(
        createOrcamento({
          categoriaId,
          usuarioId,
          limite: 1500,
          mes: 1,
          ano: 2025,
        })
      ).rejects.toThrow();
    });
  });

  describe('getOrcamentoById', () => {
    it('should return budget by id', async () => {
      const created = await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      const found = await getOrcamentoById(created._id);

      expect(found).toBeDefined();
      expect(found?._id).toEqual(created._id);
    });

    it('should return null for non-existent budget', async () => {
      const fakeId = new mongoose.Types.ObjectId() as OrcamentoId;
      const found = await getOrcamentoById(fakeId);

      expect(found).toBeNull();
    });
  });

  describe('getOrcamentosByUser', () => {
    it('should return all budgets for user', async () => {
      await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1500,
        mes: 2,
        ano: 2025,
      });

      const budgets = await getOrcamentosByUser(usuarioId);

      expect(budgets).toHaveLength(2);
    });

    it('should filter budgets by month and year', async () => {
      await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1500,
        mes: 2,
        ano: 2025,
      });

      const budgets = await getOrcamentosByUser(usuarioId, { mes: 1, ano: 2025 });

      expect(budgets).toHaveLength(1);
      expect(budgets[0].mes).toBe(1);
    });

    it('should return empty array for user with no budgets', async () => {
      const otherUserId = new mongoose.Types.ObjectId() as UsuarioId;
      const budgets = await getOrcamentosByUser(otherUserId);

      expect(budgets).toHaveLength(0);
    });
  });

  describe('updateLimite', () => {
    it('should update budget limit', async () => {
      const orcamento = await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      const updated = await updateLimite(orcamento._id, 1500);

      expect(updated?.limite).toBe(1500);
    });

    it('should allow updating to zero limit', async () => {
      const orcamento = await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      const updated = await updateLimite(orcamento._id, 0);

      expect(updated?.limite).toBe(0);
    });

    it('should reject negative limit', async () => {
      const orcamento = await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      await expect(updateLimite(orcamento._id, -500)).rejects.toThrow();
    });

    it('should return null for non-existent budget', async () => {
      const fakeId = new mongoose.Types.ObjectId() as OrcamentoId;
      const updated = await updateLimite(fakeId, 1500);

      expect(updated).toBeNull();
    });
  });

  describe('deleteOrcamento', () => {
    it('should delete budget', async () => {
      const orcamento = await createOrcamento({
        categoriaId,
        usuarioId,
        limite: 1000,
        mes: 1,
        ano: 2025,
      });

      const deleted = await deleteOrcamento(orcamento._id, usuarioId);

      expect(deleted).toBe(true);

      const found = await getOrcamentoById(orcamento._id);
      expect(found).toBeNull();
    });

    it('should return false for non-existent budget', async () => {
      const fakeId = new mongoose.Types.ObjectId() as OrcamentoId;
      const deleted = await deleteOrcamento(fakeId, usuarioId);

      expect(deleted).toBe(false);
    });
  });

  describe('getConsumo', () => {
    it('should return 0 for budget with no transactions', async () => {
      const consumo = await getConsumo(categoriaId, usuarioId, 1, 2025);

      expect(consumo).toBe(0);
    });

    it('should calculate consumption from transactions', async () => {
      await TransacaoModel.create({
        descricao: 'Mercado',
        valor: 200,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await TransacaoModel.create({
        descricao: 'Restaurante',
        valor: 150,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-01-20'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const consumo = await getConsumo(categoriaId, usuarioId, 1, 2025);

      expect(consumo).toBe(350);
    });

    it('should only include transactions from specified month/year', async () => {
      await TransacaoModel.create({
        descricao: 'Janeiro',
        valor: 200,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await TransacaoModel.create({
        descricao: 'Fevereiro',
        valor: 150,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-02-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const consumo = await getConsumo(categoriaId, usuarioId, 1, 2025);

      expect(consumo).toBe(200);
    });

    it('should only include despesa transactions', async () => {
      await TransacaoModel.create({
        descricao: 'Despesa',
        valor: 200,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await TransacaoModel.create({
        descricao: 'Receita',
        valor: 500,
        tipo: 'receita',
        meioPagamento: 'pix',
        data: new Date('2025-01-20'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      const consumo = await getConsumo(categoriaId, usuarioId, 1, 2025);

      expect(consumo).toBe(200);
    });

    it('should only include efetivada transactions', async () => {
      await TransacaoModel.create({
        descricao: 'Efetivada',
        valor: 200,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-01-15'),
        categoriaId,
        usuarioId,
        status: 'efetivada',
      });

      await TransacaoModel.create({
        descricao: 'Pendente',
        valor: 150,
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        data: new Date('2025-01-20'),
        categoriaId,
        usuarioId,
        status: 'pendente',
      });

      const consumo = await getConsumo(categoriaId, usuarioId, 1, 2025);

      expect(consumo).toBe(200);
    });
  });
});
