import Fastify from 'fastify';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { BoletoModel } from '../src/models/boleto.model';
import { CategoriaModel } from '../src/models/categoria.model';
import { ContaModel } from '../src/models/conta.model';
import { TransacaoModel } from '../src/models/transacao.model';
import type { BoletoId, CategoriaId, ContaId, UsuarioId } from '../src/models/types/branded-ids';
import { UsuarioModel } from '../src/models/usuario.model';
import { boletoRoutes } from '../src/routes/boleto.routes';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-boleto';

describe('Boleto Routes Integration Tests', () => {
  const fastify = Fastify();
  let usuarioId: UsuarioId;
  let categoriaId: CategoriaId;
  let contaId: ContaId;
  let authToken: string;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    await fastify.register(boletoRoutes);

    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'boleto-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;

    authToken = 'mock-token';

    const categoria = await CategoriaModel.create({
      nome: 'Contas a Pagar',
      descricao: 'Categoria de boletos',
      usuarioId,
      padrao: true,
    });
    categoriaId = categoria._id as CategoriaId;

    const conta = await ContaModel.create({
      nome: 'Conta Corrente',
      tipo: 'corrente',
      saldoInicial: 5000,
      saldoAtual: 5000,
      usuarioId,
    });
    contaId = conta._id as ContaId;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await fastify.close();
  });

  beforeEach(async () => {
    await BoletoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
  });

  describe('POST /boletos', () => {
    it('should create a simple boleto', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/boletos',
        payload: {
          descricao: 'Conta de Luz - Janeiro/2025',
          tipo: 'luz',
          valor: 150.5,
          dataVencimento: '2025-02-10',
          dataEmissao: '2025-01-25',
          fornecedor: 'Cemig',
          categoriaId: categoriaId.toString(),
          recorrente: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.boletoId).toBeDefined();
      expect(body.data.descricao).toBe('Conta de Luz - Janeiro/2025');
      expect(body.data.valor).toBe(150.5);
      expect(body.data.status).toBe('pendente');
    });

    it('should create a recurrent boleto', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/boletos',
        payload: {
          descricao: 'Internet Fibra',
          tipo: 'internet',
          valor: 99.9,
          dataVencimento: '2025-02-15',
          dataEmissao: '2025-02-01',
          fornecedor: 'NET',
          categoriaId: categoriaId.toString(),
          recorrente: true,
          diaVencimentoRecorrente: 15,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.recorrente).toBe(true);
      expect(body.data.diaVencimentoRecorrente).toBe(15);
    });

    it('should reject invalid boleto type', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/boletos',
        payload: {
          descricao: 'Invalid',
          tipo: 'invalid_type',
          valor: 100,
          dataVencimento: '2025-02-10',
          dataEmissao: '2025-01-25',
          categoriaId: categoriaId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /boletos', () => {
    beforeEach(async () => {
      await BoletoModel.create({
        descricao: 'Boleto 1',
        tipo: 'luz',
        valor: 100,
        dataVencimento: new Date('2025-02-10'),
        dataEmissao: new Date('2025-01-25'),
        status: 'pendente',
        categoriaId,
        usuarioId,
      });

      await BoletoModel.create({
        descricao: 'Boleto 2',
        tipo: 'agua',
        valor: 80,
        dataVencimento: new Date('2025-02-15'),
        dataEmissao: new Date('2025-01-28'),
        status: 'pago',
        dataPagamento: new Date('2025-02-14'),
        categoriaId,
        usuarioId,
      });
    });

    it('should list all boletos', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/boletos',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(2);
    });

    it('should filter boletos by status', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/boletos?status=pendente',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].status).toBe('pendente');
    });

    it('should filter boletos by tipo', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/boletos?tipo=agua',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].tipo).toBe('agua');
    });
  });

  describe('GET /boletos/:id', () => {
    let boletoId: BoletoId;

    beforeEach(async () => {
      const boleto = await BoletoModel.create({
        descricao: 'Boleto Test',
        tipo: 'luz',
        valor: 200,
        dataVencimento: new Date('2025-02-10'),
        dataEmissao: new Date('2025-01-25'),
        status: 'pendente',
        categoriaId,
        usuarioId,
      });
      boletoId = boleto._id as BoletoId;
    });

    it('should get boleto by id', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: `/boletos/${boletoId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.descricao).toBe('Boleto Test');
    });

    it('should return 404 for non-existent boleto', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await fastify.inject({
        method: 'GET',
        url: `/boletos/${fakeId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('POST /boletos/:id/pagar', () => {
    let boletoId: BoletoId;

    beforeEach(async () => {
      const boleto = await BoletoModel.create({
        descricao: 'Boleto para Pagar',
        tipo: 'luz',
        valor: 150,
        dataVencimento: new Date('2025-02-10'),
        dataEmissao: new Date('2025-01-25'),
        status: 'pendente',
        categoriaId,
        usuarioId,
      });
      boletoId = boleto._id as BoletoId;

      const conta = await ContaModel.findById(contaId);
      if (conta) {
        conta.saldoAtual = 5000;
        await conta.save();
      }
    });

    it('should pay boleto and create transaction', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: `/boletos/${boletoId}/pagar`,
        payload: {
          dataPagamento: '2025-02-09',
          contaId: contaId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('pago');
      expect(body.data.transacaoId).toBeDefined();

      const conta = await ContaModel.findById(contaId);
      expect(conta?.saldoAtual).toBe(4850);
    });

    it('should reject payment if insufficient balance', async () => {
      const conta = await ContaModel.findById(contaId);
      if (conta) {
        conta.saldoAtual = 50;
        await conta.save();
      }

      const response = await fastify.inject({
        method: 'POST',
        url: `/boletos/${boletoId}/pagar`,
        payload: {
          dataPagamento: '2025-02-09',
          contaId: contaId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /boletos/:id/marcar-pago', () => {
    let boletoId: BoletoId;

    beforeEach(async () => {
      const boleto = await BoletoModel.create({
        descricao: 'Boleto para Marcar',
        tipo: 'agua',
        valor: 80,
        dataVencimento: new Date('2025-02-10'),
        dataEmissao: new Date('2025-01-25'),
        status: 'pendente',
        categoriaId,
        usuarioId,
      });
      boletoId = boleto._id as BoletoId;
    });

    it('should mark boleto as paid without creating transaction', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: `/boletos/${boletoId}/marcar-pago`,
        payload: {
          dataPagamento: '2025-02-08',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('pago');

      const conta = await ContaModel.findById(contaId);
      expect(conta?.saldoAtual).toBe(5000);
    });
  });

  describe('POST /boletos/:id/cancelar', () => {
    let boletoId: BoletoId;

    beforeEach(async () => {
      const boleto = await BoletoModel.create({
        descricao: 'Boleto para Cancelar',
        tipo: 'luz',
        valor: 100,
        dataVencimento: new Date('2025-02-10'),
        dataEmissao: new Date('2025-01-25'),
        status: 'pendente',
        categoriaId,
        usuarioId,
      });
      boletoId = boleto._id as BoletoId;
    });

    it('should cancel boleto', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: `/boletos/${boletoId}/cancelar`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('cancelado');
    });
  });

  describe('DELETE /boletos/:id', () => {
    let boletoId: BoletoId;

    beforeEach(async () => {
      const boleto = await BoletoModel.create({
        descricao: 'Boleto para Excluir',
        tipo: 'luz',
        valor: 100,
        dataVencimento: new Date('2025-02-10'),
        dataEmissao: new Date('2025-01-25'),
        status: 'pendente',
        categoriaId,
        usuarioId,
      });
      boletoId = boleto._id as BoletoId;
    });

    it('should delete boleto', async () => {
      const response = await fastify.inject({
        method: 'DELETE',
        url: `/boletos/${boletoId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const boleto = await BoletoModel.findById(boletoId);
      expect(boleto).toBeNull();
    });
  });

  describe('GET /boletos/vencimentos', () => {
    beforeEach(async () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      const nextMonth = new Date(today);
      nextMonth.setDate(nextMonth.getDate() + 30);

      await BoletoModel.create({
        descricao: 'Vence Amanhã',
        tipo: 'luz',
        valor: 100,
        dataVencimento: tomorrow,
        dataEmissao: today,
        status: 'pendente',
        categoriaId,
        usuarioId,
      });

      await BoletoModel.create({
        descricao: 'Vence Próxima Semana',
        tipo: 'agua',
        valor: 80,
        dataVencimento: nextWeek,
        dataEmissao: today,
        status: 'pendente',
        categoriaId,
        usuarioId,
      });

      await BoletoModel.create({
        descricao: 'Vence Mês que Vem',
        tipo: 'internet',
        valor: 120,
        dataVencimento: nextMonth,
        dataEmissao: today,
        status: 'pendente',
        categoriaId,
        usuarioId,
      });
    });

    it('should get upcoming boletos in next 7 days', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/boletos/vencimentos?days=7',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(2);
    });

    it('should get upcoming boletos in next 30 days', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/boletos/vencimentos?days=30',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(3);
    });
  });
});
