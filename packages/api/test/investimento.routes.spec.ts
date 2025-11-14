import Fastify from 'fastify';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoriaModel } from '../src/models/categoria.model';
import { ContaModel } from '../src/models/conta.model';
import { InvestimentoModel } from '../src/models/investimento.model';
import { MetaModel } from '../src/models/meta.model';
import { TransacaoModel } from '../src/models/transacao.model';
import type {
  CategoriaId,
  ContaId,
  InvestimentoId,
  MetaId,
  UsuarioId,
} from '../src/models/types/branded-ids';
import { UsuarioModel } from '../src/models/usuario.model';
import { investimentoRoutes } from '../src/routes/investimento.routes';
import * as authService from '../src/services/auth.service';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-investimento';

describe('Investimento Routes Integration Tests', () => {
  const fastify = Fastify();
  let usuarioId: UsuarioId;
  let otherUsuarioId: UsuarioId;
  let categoriaId: CategoriaId;
  let contaId: ContaId;
  let metaId: MetaId;
  let authToken: string;
  let otherAuthToken: string;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);

    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'investimento-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;
    authToken = 'mock-token';

    const otherUsuario = await UsuarioModel.create({
      nome: 'Other User',
      email: 'other-user@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    otherUsuarioId = otherUsuario._id as UsuarioId;
    otherAuthToken = 'other-mock-token';

    const categoria = await CategoriaModel.create({
      nome: 'Investimentos',
      descricao: 'Categoria de investimentos',
      padrao: true,
    });
    categoriaId = categoria._id as CategoriaId;

    const conta = await ContaModel.create({
      nome: 'Conta Investimentos',
      tipo: 'corrente',
      saldoInicial: 10000,
      saldoAtual: 10000,
      usuarioId,
    });
    contaId = conta._id as ContaId;

    const meta = await MetaModel.create({
      descricao: 'Meta de Aposentadoria',
      valorAlvo: 100000,
      dataInicio: new Date('2025-01-01'),
      dataAlvo: new Date('2035-01-01'),
      tipoMeta: 'aposentadoria',
      usuarioId,
    });
    metaId = meta._id as MetaId;

    // Mock verifyToken to bypass authentication
    vi.spyOn(authService, 'verifyToken').mockImplementation((token: string) => {
      if (token === authToken) {
        return { userId: usuarioId.toString(), email: 'investimento-test@example.com' };
      }
      if (token === otherAuthToken) {
        return { userId: otherUsuarioId.toString(), email: 'other-user@example.com' };
      }
      return null;
    });

    await fastify.register(investimentoRoutes, { prefix: '/investimentos' });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await fastify.close();
  });

  beforeEach(async () => {
    await InvestimentoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
  });

  describe('POST /investimentos - Create Investment', () => {
    it('should create CDB investimento with all fields', async () => {
      const DESCRICAO = 'CDB Banco XYZ';
      const VALOR_APLICADO = 5000;
      const VALOR_ATUAL = 5000;
      const DATA_APLICACAO = '2025-01-15';
      const DATA_VENCIMENTO = '2027-01-15';
      const TAXA_RENDIMENTO = 12.5;

      const response = await fastify.inject({
        method: 'POST',
        url: '/investimentos',
        payload: {
          descricao: DESCRICAO,
          tipoInvestimento: 'cdb',
          perfilRisco: 'conservador',
          valorAplicado: VALOR_APLICADO,
          valorAtual: VALOR_ATUAL,
          dataAplicacao: DATA_APLICACAO,
          dataVencimento: DATA_VENCIMENTO,
          taxaRendimento: TAXA_RENDIMENTO,
          indexador: 'cdi',
          liquidez: 'vencimento',
          criarTransacao: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento).toBeDefined();
      expect(body.investimento.descricao).toBe(DESCRICAO);
      expect(body.investimento.valorAplicado).toBe(VALOR_APLICADO);
      expect(body.investimento.status).toBe('ativo');
    });

    it('should create investimento and automatic transaction when contaId provided', async () => {
      const VALOR = 3000;

      const response = await fastify.inject({
        method: 'POST',
        url: '/investimentos',
        payload: {
          descricao: 'Tesouro Direto IPCA+',
          tipoInvestimento: 'tesouro_direto',
          perfilRisco: 'moderado',
          valorAplicado: VALOR,
          valorAtual: VALOR,
          dataAplicacao: '2025-01-20',
          liquidez: 'd1',
          contaId: contaId.toString(),
          criarTransacao: true,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      // Verify transaction was created
      const transacao = await TransacaoModel.findOne({
        investimentoId: body.investimento._id,
      });
      expect(transacao).toBeDefined();
      expect(transacao?.tipo).toBe('despesa');
      expect(transacao?.valor).toBe(VALOR);
    });

    it('should create investimento linked to meta', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/investimentos',
        payload: {
          descricao: 'Ações PETR4',
          tipoInvestimento: 'acoes',
          perfilRisco: 'arrojado',
          valorAplicado: 2000,
          valorAtual: 2000,
          dataAplicacao: '2025-01-10',
          liquidez: 'imediata',
          metaId: metaId.toString(),
          criarTransacao: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.investimento.metaId?.toString()).toBe(metaId.toString());
    });

    it('should reject invalid valorAplicado', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/investimentos',
        payload: {
          descricao: 'Invalid Investment',
          tipoInvestimento: 'cdb',
          perfilRisco: 'conservador',
          valorAplicado: 0,
          valorAtual: 0,
          dataAplicacao: '2025-01-15',
          liquidez: 'vencimento',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBeDefined();
    });

    it('should reject unauthorized request', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/investimentos',
        payload: {
          descricao: 'Test',
          tipoInvestimento: 'cdb',
          perfilRisco: 'conservador',
          valorAplicado: 1000,
          valorAtual: 1000,
          dataAplicacao: '2025-01-15',
          liquidez: 'vencimento',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /investimentos - List Investments', () => {
    let investimentoId1: InvestimentoId;
    let investimentoId2: InvestimentoId;

    beforeEach(async () => {
      const inv1 = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB Banco A',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5200,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId1 = inv1._id as InvestimentoId;

      const inv2 = await InvestimentoModel.create({
        usuarioId,
        descricao: 'Ações VALE3',
        tipoInvestimento: 'acoes',
        perfilRisco: 'arrojado',
        valorAplicado: 3000,
        valorAtual: 2800,
        dataAplicacao: new Date('2025-01-05'),
        liquidez: 'imediata',
        status: 'ativo',
      });
      investimentoId2 = inv2._id as InvestimentoId;
    });

    it('should list all user investimentos', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/investimentos',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimentos).toHaveLength(2);
    });

    it('should filter by tipo', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/investimentos?tipo=cdb',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimentos).toHaveLength(1);
      expect(body.investimentos[0].tipoInvestimento).toBe('cdb');
    });

    it('should filter by perfilRisco', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/investimentos?perfilRisco=arrojado',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimentos).toHaveLength(1);
      expect(body.investimentos[0].perfilRisco).toBe('arrojado');
    });

    it('should filter by status', async () => {
      await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB Resgatado',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 1000,
        valorAtual: 0,
        dataAplicacao: new Date('2024-01-10'),
        liquidez: 'vencimento',
        status: 'resgatado',
      });

      const response = await fastify.inject({
        method: 'GET',
        url: '/investimentos?status=resgatado',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimentos).toHaveLength(1);
      expect(body.investimentos[0].status).toBe('resgatado');
    });

    it('should isolate users - not return other user investimentos', async () => {
      await InvestimentoModel.create({
        usuarioId: otherUsuarioId,
        descricao: 'Other User Investment',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 10000,
        valorAtual: 10000,
        dataAplicacao: new Date('2025-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
      });

      const response = await fastify.inject({
        method: 'GET',
        url: '/investimentos',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimentos).toHaveLength(2);
      expect(
        body.investimentos.every((inv: any) => inv.descricao !== 'Other User Investment')
      ).toBe(true);
    });
  });

  describe('GET /investimentos/:id - Get Investment', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB Test',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5200,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should get investimento by id', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: `/investimentos/${investimentoId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.descricao).toBe('CDB Test');
    });

    it('should return 404 for non-existent investimento', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await fastify.inject({
        method: 'GET',
        url: `/investimentos/${fakeId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 403 for other user investimento', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: `/investimentos/${investimentoId}`,
        headers: {
          authorization: `Bearer ${otherAuthToken}`,
        },
      });

      expect(response.statusCode).toBe(403);
    });
  });

  describe('PUT /investimentos/:id - Update Investment', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB Original',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should update investimento description', async () => {
      const NEW_DESCRICAO = 'CDB Atualizado';

      const response = await fastify.inject({
        method: 'PUT',
        url: `/investimentos/${investimentoId}`,
        payload: {
          descricao: NEW_DESCRICAO,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.descricao).toBe(NEW_DESCRICAO);
    });

    it('should update valorAtual manually', async () => {
      const NEW_VALOR = 5300;

      const response = await fastify.inject({
        method: 'PUT',
        url: `/investimentos/${investimentoId}`,
        payload: {
          valorAtual: NEW_VALOR,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimento.valorAtual).toBe(NEW_VALOR);
    });

    it('should return 403 for other user investimento', async () => {
      const response = await fastify.inject({
        method: 'PUT',
        url: `/investimentos/${investimentoId}`,
        payload: {
          descricao: 'Hacked',
        },
        headers: {
          authorization: `Bearer ${otherAuthToken}`,
        },
      });

      expect(response.statusCode).toBe(403);
    });
  });

  describe('DELETE /investimentos/:id - Delete Investment', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB to Delete',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 1000,
        valorAtual: 1000,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should delete investimento without transactions', async () => {
      const response = await fastify.inject({
        method: 'DELETE',
        url: `/investimentos/${investimentoId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const deleted = await InvestimentoModel.findById(investimentoId);
      expect(deleted).toBeNull();
    });

    it('should delete investimento and cascade delete linked transactions', async () => {
      await TransacaoModel.create({
        usuarioId,
        descricao: 'Aplicação CDB',
        valor: 1000,
        data: new Date('2025-01-10'),
        tipo: 'despesa',
        meioPagamento: 'debito_conta',
        categoriaId,
        contaId,
        investimentoId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
      });

      const response = await fastify.inject({
        method: 'DELETE',
        url: `/investimentos/${investimentoId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const transacoes = await TransacaoModel.find({ investimentoId });
      expect(transacoes).toHaveLength(0);
    });

    it('should return 403 for other user investimento', async () => {
      const response = await fastify.inject({
        method: 'DELETE',
        url: `/investimentos/${investimentoId}`,
        headers: {
          authorization: `Bearer ${otherAuthToken}`,
        },
      });

      expect(response.statusCode).toBe(403);
    });
  });

  describe('GET /investimentos/:id/metricas - Get Metrics', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB com Métricas',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5500,
        dataAplicacao: new Date('2024-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
        aportes: [
          {
            data: new Date('2024-06-10'),
            valor: 1000,
          },
        ],
        rendimentos: [
          {
            data: new Date('2024-12-10'),
            valor: 500,
            percentual: 10,
            tipo: 'juros',
            fonte: 'manual',
          },
        ],
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should calculate correct metrics', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: `/investimentos/${investimentoId}/metricas`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.metricas).toBeDefined();
      expect(body.metricas.totalAportes).toBe(1000);
      expect(body.metricas.totalRendimentos).toBe(500);
      expect(body.metricas.ganhoPerda).toBe(500);
    });
  });

  describe('POST /investimentos/:id/aportes - Register Aporte', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB para Aporte',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should register aporte and update valorAplicado', async () => {
      const VALOR_APORTE = 2000;

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/aportes`,
        payload: {
          data: '2025-02-01',
          valor: VALOR_APORTE,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.valorAplicado).toBe(7000);
      expect(body.investimento.aportes).toHaveLength(1);
    });

    it('should create automatic transaction when contaId provided', async () => {
      const VALOR_APORTE = 1500;

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/aportes`,
        payload: {
          data: '2025-02-15',
          valor: VALOR_APORTE,
          contaId: contaId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.transacao).toBeDefined();
      expect(body.transacao.valor).toBe(VALOR_APORTE);
      expect(body.transacao.tipo).toBe('despesa');
    });
  });

  describe('POST /investimentos/:id/resgates - Register Resgate', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB para Resgate',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5500,
        dataAplicacao: new Date('2024-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should register partial resgate', async () => {
      const VALOR_RESGATE = 2000;

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/resgates`,
        payload: {
          dataResgate: '2025-01-20',
          valorBruto: VALOR_RESGATE,
          tipo: 'parcial',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.status).toBe('ativo');
      expect(body.investimento.resgates).toHaveLength(1);
    });

    it('should register total resgate and update status', async () => {
      const VALOR_TOTAL = 5500;

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/resgates`,
        payload: {
          dataResgate: '2025-01-20',
          valorBruto: VALOR_TOTAL,
          tipo: 'total',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimento.status).toBe('resgatado');
      expect(body.investimento.valorAtual).toBe(0);
    });

    it('should calculate IR correctly on resgate', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/resgates`,
        payload: {
          dataResgate: '2025-01-20',
          valorBruto: 5500,
          tipo: 'total',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      const resgate = body.investimento.resgates[0];
      expect(resgate.impostoRetido).toBeGreaterThan(0);
      expect(resgate.valorLiquido).toBeLessThan(resgate.valorBruto);
    });
  });

  describe('POST /investimentos/:id/rendimentos - Register Rendimento', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'Ações para Rendimento',
        tipoInvestimento: 'acoes',
        perfilRisco: 'arrojado',
        valorAplicado: 3000,
        valorAtual: 3000,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'imediata',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should register positive rendimento (dividends)', async () => {
      const VALOR_RENDIMENTO = 150;

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/rendimentos`,
        payload: {
          data: '2025-02-01',
          valor: VALOR_RENDIMENTO,
          tipo: 'dividendos',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.valorAtual).toBe(3150);
      expect(body.investimento.rendimentos).toHaveLength(1);
    });

    it('should register negative rendimento (loss)', async () => {
      const PERDA = -500;

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/rendimentos`,
        payload: {
          data: '2025-02-15',
          valor: PERDA,
          tipo: 'valorizacao',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.investimento.valorAtual).toBe(2500);
    });
  });

  describe('POST /investimentos/:id/vincular-meta - Link to Meta', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB para Vincular',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5200,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should vincular investimento to meta', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/vincular-meta`,
        payload: {
          metaId: metaId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.metaId?.toString()).toBe(metaId.toString());
      expect(body.meta).toBeDefined();
    });

    it('should reject invalid metaId', async () => {
      const fakeMetaId = new mongoose.Types.ObjectId();

      const response = await fastify.inject({
        method: 'POST',
        url: `/investimentos/${investimentoId}/vincular-meta`,
        payload: {
          metaId: fakeMetaId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('DELETE /investimentos/:id/desvincular-meta - Unlink from Meta', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const inv = await InvestimentoModel.create({
        usuarioId,
        descricao: 'CDB Vinculado',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5200,
        dataAplicacao: new Date('2025-01-10'),
        liquidez: 'vencimento',
        status: 'ativo',
        metaId,
      });
      investimentoId = inv._id as InvestimentoId;
    });

    it('should desvincular investimento from meta', async () => {
      const response = await fastify.inject({
        method: 'DELETE',
        url: `/investimentos/${investimentoId}/desvincular-meta`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.investimento.metaId).toBeUndefined();
    });
  });
});
