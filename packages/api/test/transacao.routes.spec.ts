import Fastify from 'fastify';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../src/models/categoria.model';
import { ContaModel } from '../src/models/conta.model';
import { TransacaoModel } from '../src/models/transacao.model';
import type { CategoriaId, ContaId, TransacaoId, UsuarioId } from '../src/models/types/branded-ids';
import { UsuarioModel } from '../src/models/usuario.model';
import { transacaoRoutes } from '../src/routes/transacao.routes';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-transacao';

describe('Transacao Routes Integration Tests', () => {
  const fastify = Fastify();
  let usuarioId: UsuarioId;
  let categoriaId: CategoriaId;
  let contaId: ContaId;
  let authToken: string;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    await fastify.register(transacaoRoutes);

    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'transacao-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;

    authToken = 'mock-token';

    const categoria = await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Categoria de alimentação',
      usuarioId,
    });
    categoriaId = categoria._id as CategoriaId;

    const conta = await ContaModel.create({
      nome: 'Conta Corrente',
      tipo: 'corrente',
      saldoInicial: 1000,
      saldoAtual: 1000,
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
    await TransacaoModel.deleteMany({});
  });

  describe('POST /transacoes', () => {
    it('should create despesa em dinheiro', async () => {
      const DESCRICAO = 'Almoço';
      const VALOR = 50;
      const DATA = '2025-01-15';

      const response = await fastify.inject({
        method: 'POST',
        url: '/transacoes',
        payload: {
          descricao: DESCRICAO,
          valor: VALOR,
          data: DATA,
          tipo: 'despesa',
          meioPagamento: 'dinheiro',
          categoriaId: categoriaId.toString(),
          recorrente: false,
          parcelada: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.transacaoId).toBeDefined();
    });

    it('should create despesa com PIX', async () => {
      const DESCRICAO = 'Transferência PIX';
      const VALOR = 100;
      const DATA = '2025-01-15';

      const response = await fastify.inject({
        method: 'POST',
        url: '/transacoes',
        payload: {
          descricao: DESCRICAO,
          valor: VALOR,
          data: DATA,
          tipo: 'despesa',
          meioPagamento: 'pix',
          categoriaId: categoriaId.toString(),
          contaId: contaId.toString(),
          recorrente: false,
          parcelada: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });

    it('should reject PIX without conta', async () => {
      const DESCRICAO = 'PIX sem conta';
      const VALOR = 50;
      const DATA = '2025-01-15';

      const response = await fastify.inject({
        method: 'POST',
        url: '/transacoes',
        payload: {
          descricao: DESCRICAO,
          valor: VALOR,
          data: DATA,
          tipo: 'despesa',
          meioPagamento: 'pix',
          categoriaId: categoriaId.toString(),
          recorrente: false,
          parcelada: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Dados inválidos');
      expect(body.validationErrors).toBeDefined();
    });

    it('should reject dinheiro with conta', async () => {
      const DESCRICAO = 'Compra';
      const VALOR = 50;
      const DATA = '2025-01-15';

      const response = await fastify.inject({
        method: 'POST',
        url: '/transacoes',
        payload: {
          descricao: DESCRICAO,
          valor: VALOR,
          data: DATA,
          tipo: 'despesa',
          meioPagamento: 'dinheiro',
          categoriaId: categoriaId.toString(),
          contaId: contaId.toString(),
          recorrente: false,
          parcelada: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Dados inválidos');
    });

    it('should reject valor negativo', async () => {
      const DESCRICAO = 'Compra';
      const VALOR_NEGATIVO = -50;
      const DATA = '2025-01-15';

      const response = await fastify.inject({
        method: 'POST',
        url: '/transacoes',
        payload: {
          descricao: DESCRICAO,
          valor: VALOR_NEGATIVO,
          data: DATA,
          tipo: 'despesa',
          meioPagamento: 'dinheiro',
          categoriaId: categoriaId.toString(),
          recorrente: false,
          parcelada: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });

    it('should reject descricao muito curta', async () => {
      const DESCRICAO_CURTA = 'A';
      const VALOR = 50;
      const DATA = '2025-01-15';

      const response = await fastify.inject({
        method: 'POST',
        url: '/transacoes',
        payload: {
          descricao: DESCRICAO_CURTA,
          valor: VALOR,
          data: DATA,
          tipo: 'despesa',
          meioPagamento: 'dinheiro',
          categoriaId: categoriaId.toString(),
          recorrente: false,
          parcelada: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /transacoes', () => {
    it('should list all transacoes for user', async () => {
      await TransacaoModel.create({
        descricao: 'Compra 1',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      await TransacaoModel.create({
        descricao: 'Compra 2',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId,
        contaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'GET',
        url: '/transacoes',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(2);
      expect(body.total).toBe(2);
    });

    it('should filter by tipo', async () => {
      await TransacaoModel.create({
        descricao: 'Receita',
        valor: 1000,
        data: new Date(),
        tipo: 'receita',
        meioPagamento: 'pix',
        categoriaId,
        contaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      await TransacaoModel.create({
        descricao: 'Despesa',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'GET',
        url: '/transacoes?tipo=receita',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].tipo).toBe('receita');
    });

    it('should filter by meioPagamento', async () => {
      await TransacaoModel.create({
        descricao: 'Compra PIX',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId,
        contaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      await TransacaoModel.create({
        descricao: 'Compra Dinheiro',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'GET',
        url: '/transacoes?meioPagamento=pix',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].meioPagamento).toBe('pix');
    });
  });

  describe('GET /transacoes/:id', () => {
    it('should get transacao by id', async () => {
      const transacao = await TransacaoModel.create({
        descricao: 'Compra',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'GET',
        url: `/transacoes/${transacao._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.descricao).toBe('Compra');
    });

    it('should return 404 for non-existent transacao', async () => {
      const ID_INVALIDO = new mongoose.Types.ObjectId();

      const response = await fastify.inject({
        method: 'GET',
        url: `/transacoes/${ID_INVALIDO}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('PUT /transacoes/:id', () => {
    it('should update transacao', async () => {
      const transacao = await TransacaoModel.create({
        descricao: 'Compra Original',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'pendente',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const NOVA_DESCRICAO = 'Compra Atualizada';

      const response = await fastify.inject({
        method: 'PUT',
        url: `/transacoes/${transacao._id}`,
        payload: {
          descricao: NOVA_DESCRICAO,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const updated = await TransacaoModel.findById(transacao._id);
      expect(updated?.descricao).toBe(NOVA_DESCRICAO);
    });
  });

  describe('DELETE /transacoes/:id', () => {
    it('should delete transacao', async () => {
      const transacao = await TransacaoModel.create({
        descricao: 'Compra',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'pendente',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'DELETE',
        url: `/transacoes/${transacao._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const deleted = await TransacaoModel.findById(transacao._id);
      expect(deleted).toBeNull();
    });
  });

  describe('GET /transacoes/search', () => {
    it('should search transacoes by description', async () => {
      const DESCRICAO_BUSCA = 'Supermercado';

      await TransacaoModel.create({
        descricao: DESCRICAO_BUSCA,
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      await TransacaoModel.create({
        descricao: 'Restaurante',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'GET',
        url: `/transacoes/search?q=${DESCRICAO_BUSCA}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].descricao).toBe(DESCRICAO_BUSCA);
    });

    it('should reject search query too short', async () => {
      const QUERY_CURTA = 'A';

      const response = await fastify.inject({
        method: 'GET',
        url: `/transacoes/search?q=${QUERY_CURTA}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /transacoes/:id/efetivar', () => {
    it('should efetivar transacao pendente', async () => {
      const transacao = await TransacaoModel.create({
        descricao: 'Compra',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'boleto',
        categoriaId,
        contaId,
        usuarioId,
        status: 'pendente',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'POST',
        url: `/transacoes/${transacao._id}/efetivar`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const efetivada = await TransacaoModel.findById(transacao._id);
      expect(efetivada?.status).toBe('efetivada');
      expect(efetivada?.dataEfetivacao).toBeDefined();
    });
  });

  describe('POST /transacoes/:id/cancelar', () => {
    it('should cancelar transacao', async () => {
      const transacao = await TransacaoModel.create({
        descricao: 'Compra',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId,
        usuarioId,
        status: 'pendente',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'POST',
        url: `/transacoes/${transacao._id}/cancelar`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const cancelada = await TransacaoModel.findById(transacao._id);
      expect(cancelada?.status).toBe('cancelada');
    });
  });

  describe('Transferências - Atualização de Saldo', () => {
    let contaOrigemId: ContaId;
    let contaDestinoId: ContaId;

    beforeEach(async () => {
      const contaOrigem = await ContaModel.create({
        nome: 'Conta Origem',
        tipo: 'corrente',
        saldoInicial: 1000,
        saldoAtual: 1000,
        usuarioId,
      });
      contaOrigemId = contaOrigem._id as ContaId;

      const contaDestino = await ContaModel.create({
        nome: 'Conta Destino',
        tipo: 'poupanca',
        saldoInicial: 500,
        saldoAtual: 500,
        usuarioId,
      });
      contaDestinoId = contaDestino._id as ContaId;
    });

    it('should update both accounts when creating efetivada transferencia', async () => {
      const VALOR_TRANSFERENCIA = 200;
      const SALDO_ORIGEM_INICIAL = 1000;
      const SALDO_DESTINO_INICIAL = 500;

      const transacao = await TransacaoModel.create({
        descricao: 'Transferência entre contas',
        valor: VALOR_TRANSFERENCIA,
        data: new Date(),
        tipo: 'transferencia',
        meioPagamento: 'pix',
        categoriaId,
        contaId: contaOrigemId,
        contaDestinoId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      expect(transacao).toBeDefined();

      const contaOrigem = await ContaModel.findById(contaOrigemId);
      const contaDestino = await ContaModel.findById(contaDestinoId);

      expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL - VALOR_TRANSFERENCIA);
      expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL + VALOR_TRANSFERENCIA);
    });

    it('should update both accounts when efetivating pending transferencia', async () => {
      const VALOR_TRANSFERENCIA = 150;
      const SALDO_ORIGEM_INICIAL = 1000;
      const SALDO_DESTINO_INICIAL = 500;

      const transacao = await TransacaoModel.create({
        descricao: 'Transferência TED',
        valor: VALOR_TRANSFERENCIA,
        data: new Date(),
        tipo: 'transferencia',
        meioPagamento: 'ted_doc',
        categoriaId,
        contaId: contaOrigemId,
        contaDestinoId,
        usuarioId,
        status: 'pendente',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'POST',
        url: `/transacoes/${transacao._id}/efetivar`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const contaOrigem = await ContaModel.findById(contaOrigemId);
      const contaDestino = await ContaModel.findById(contaDestinoId);

      expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL - VALOR_TRANSFERENCIA);
      expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL + VALOR_TRANSFERENCIA);
    });

    it('should revert both accounts when canceling efetivada transferencia', async () => {
      const VALOR_TRANSFERENCIA = 100;
      const SALDO_ORIGEM_INICIAL = 1000;
      const SALDO_DESTINO_INICIAL = 500;

      const transacao = await TransacaoModel.create({
        descricao: 'Transferência a cancelar',
        valor: VALOR_TRANSFERENCIA,
        data: new Date(),
        tipo: 'transferencia',
        meioPagamento: 'pix',
        categoriaId,
        contaId: contaOrigemId,
        contaDestinoId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'POST',
        url: `/transacoes/${transacao._id}/cancelar`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const contaOrigem = await ContaModel.findById(contaOrigemId);
      const contaDestino = await ContaModel.findById(contaDestinoId);

      expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL);
      expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL);
    });

    it('should revert both accounts when deleting efetivada transferencia', async () => {
      const VALOR_TRANSFERENCIA = 250;
      const SALDO_ORIGEM_INICIAL = 1000;
      const SALDO_DESTINO_INICIAL = 500;

      const transacao = await TransacaoModel.create({
        descricao: 'Transferência a deletar',
        valor: VALOR_TRANSFERENCIA,
        data: new Date(),
        tipo: 'transferencia',
        meioPagamento: 'pix',
        categoriaId,
        contaId: contaOrigemId,
        contaDestinoId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const response = await fastify.inject({
        method: 'DELETE',
        url: `/transacoes/${transacao._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const contaOrigem = await ContaModel.findById(contaOrigemId);
      const contaDestino = await ContaModel.findById(contaDestinoId);

      expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL);
      expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL);
    });

    it('should update saldo when receiving PIX', async () => {
      const VALOR_PIX = 300;
      const SALDO_INICIAL = 1000;

      await TransacaoModel.create({
        descricao: 'PIX Recebido',
        valor: VALOR_PIX,
        data: new Date(),
        tipo: 'receita',
        meioPagamento: 'pix',
        categoriaId,
        contaId: contaOrigemId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const conta = await ContaModel.findById(contaOrigemId);
      expect(conta?.saldoAtual).toBe(SALDO_INICIAL + VALOR_PIX);
    });

    it('should update saldo when sending PIX', async () => {
      const VALOR_PIX = 150;
      const SALDO_INICIAL = 1000;

      await TransacaoModel.create({
        descricao: 'PIX Enviado',
        valor: VALOR_PIX,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId,
        contaId: contaOrigemId,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const conta = await ContaModel.findById(contaOrigemId);
      expect(conta?.saldoAtual).toBe(SALDO_INICIAL - VALOR_PIX);
    });
  });
});
