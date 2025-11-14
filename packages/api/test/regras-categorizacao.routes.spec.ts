import Fastify from 'fastify';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../src/models/categoria.model';
import { RegraCategorizacaoModel } from '../src/models/regra-categorizacao.model';
import type {
  CategoriaId,
  RegraCategorizacaoModelId,
  UsuarioId,
} from '../src/models/types/branded-ids';
import { UsuarioModel } from '../src/models/usuario.model';
import { regraCategorizacaoRoutes } from '../src/routes/regras-categorizacao.routes';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-regras';

describe('Regras Categorizacao Routes Integration Tests', () => {
  const fastify = Fastify();
  let usuarioId: UsuarioId;
  let categoriaTransporteId: CategoriaId;
  let categoriaAlimentacaoId: CategoriaId;
  let categoriaEntretenimentoId: CategoriaId;
  let authToken: string;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    await fastify.register(regraCategorizacaoRoutes);

    // Create test user
    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'regras-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;
    authToken = 'mock-token';

    // Create test categories
    const categoriaTransporte = await CategoriaModel.create({
      nome: 'Transporte',
      descricao: 'Categoria de transporte',
      usuarioId,
    });
    categoriaTransporteId = categoriaTransporte._id as CategoriaId;

    const categoriaAlimentacao = await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Categoria de alimentação',
      usuarioId,
    });
    categoriaAlimentacaoId = categoriaAlimentacao._id as CategoriaId;

    const categoriaEntretenimento = await CategoriaModel.create({
      nome: 'Entretenimento',
      descricao: 'Categoria de entretenimento',
      usuarioId,
    });
    categoriaEntretenimentoId = categoriaEntretenimento._id as CategoriaId;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await fastify.close();
  });

  beforeEach(async () => {
    await RegraCategorizacaoModel.deleteMany({});
  });

  describe('POST /regras-categorizacao', () => {
    it('should create simple pattern rule', async () => {
      const PADRAO = 'UBER';
      const PRIORIDADE = 0;
      const TIPO = 'contém';

      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: PADRAO,
          categoriaId: categoriaTransporteId.toString(),
          prioridade: PRIORIDADE,
          tipoCorrespondencia: TIPO,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.padrao).toBe(PADRAO);
      expect(body.data.tipoCorrespondencia).toBe(TIPO);
    });

    it('should create exact match rule', async () => {
      const PADRAO = 'Netflix';
      const TIPO = 'exato';

      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: PADRAO,
          categoriaId: categoriaEntretenimentoId.toString(),
          tipoCorrespondencia: TIPO,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.data.tipoCorrespondencia).toBe(TIPO);
    });

    it('should create regex pattern rule', async () => {
      const PADRAO = '^(IFOOD|RAPPI|UBER\\s*EATS)';
      const TIPO = 'regex';

      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: PADRAO,
          categoriaId: categoriaAlimentacaoId.toString(),
          tipoCorrespondencia: TIPO,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.data.tipoCorrespondencia).toBe(TIPO);
    });

    it('should reject invalid regex pattern', async () => {
      const INVALID_REGEX = '[a-z';

      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: INVALID_REGEX,
          categoriaId: categoriaAlimentacaoId.toString(),
          tipoCorrespondencia: 'regex',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain('regex');
    });

    it('should reject duplicate pattern', async () => {
      const PADRAO = 'UBER';

      // Create first rule
      await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: PADRAO,
          categoriaId: categoriaTransporteId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      // Try to create duplicate
      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: PADRAO,
          categoriaId: categoriaAlimentacaoId.toString(), // Different category
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain('já existe');
    });

    it('should enforce max 100 rules limit', async () => {
      // Create 100 rules
      const createPromises = Array.from({ length: 100 }, (_, i) =>
        RegraCategorizacaoModel.create({
          usuarioId,
          padrao: `PATTERN_${i}`,
          categoriaId: categoriaTransporteId,
          prioridade: 0,
          ativo: true,
          tipoCorrespondencia: 'contém',
        })
      );

      await Promise.all(createPromises);

      // Try to create 101st rule
      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: 'PATTERN_101',
          categoriaId: categoriaTransporteId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toContain('Limite');
    });

    it('should validate pattern length', async () => {
      const SHORT_PATTERN = 'A';

      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: SHORT_PATTERN,
          categoriaId: categoriaTransporteId.toString(),
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });

    it('should require authentication', async () => {
      const response = await fastify.inject({
        method: 'POST',
        url: '/regras-categorizacao',
        payload: {
          padrao: 'UBER',
          categoriaId: categoriaTransporteId.toString(),
        },
        // No authorization header
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /regras-categorizacao', () => {
    beforeEach(async () => {
      // Create test rules
      await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'UBER',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'IFOOD',
        categoriaId: categoriaAlimentacaoId,
        prioridade: 5,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'OLD_RULE',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: false,
        tipoCorrespondencia: 'contém',
      });
    });

    it('should list all user rules', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/regras-categorizacao',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.total).toBe(3);
      expect(body.data.length).toBe(3);
    });

    it('should filter by ativo status', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/regras-categorizacao?ativo=true',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.total).toBe(2);
      expect(body.data.every((r: { ativo: boolean }) => r.ativo)).toBe(true);
    });

    it('should filter by category', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: `/regras-categorizacao?categoriaId=${categoriaAlimentacaoId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.total).toBe(1);
      expect(body.data[0].padrao).toBe('IFOOD');
    });
  });

  describe('GET /regras-categorizacao/:id', () => {
    it('should return rule details', async () => {
      const rule = await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'UBER',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
        observacoes: 'Test rule',
      });

      const response = await fastify.inject({
        method: 'GET',
        url: `/regras-categorizacao/${rule._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data.padrao).toBe('UBER');
      expect(body.data.observacoes).toBe('Test rule');
    });

    it('should enforce user isolation', async () => {
      const otherUser = await UsuarioModel.create({
        nome: 'Other User',
        email: 'other-regras@example.com',
        senha: 'senha123',
        pinHash: 'hash123',
        pinSalt: 'salt123',
      });

      const rule = await RegraCategorizacaoModel.create({
        usuarioId: otherUser._id,
        padrao: 'SECRET',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const response = await fastify.inject({
        method: 'GET',
        url: `/regras-categorizacao/${rule._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(403);
    });
  });

  describe('PUT /regras-categorizacao/:id', () => {
    it('should update rule pattern', async () => {
      const rule = await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'UBER',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const NEW_PATTERN = 'UBER TRIP';

      const response = await fastify.inject({
        method: 'PUT',
        url: `/regras-categorizacao/${rule._id}`,
        payload: {
          padrao: NEW_PATTERN,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const updated = await RegraCategorizacaoModel.findById(rule._id);
      expect(updated?.padrao).toBe(NEW_PATTERN);
    });

    it('should update rule priority', async () => {
      const rule = await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'UBER',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const NEW_PRIORITY = 10;

      const response = await fastify.inject({
        method: 'PUT',
        url: `/regras-categorizacao/${rule._id}`,
        payload: {
          prioridade: NEW_PRIORITY,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const updated = await RegraCategorizacaoModel.findById(rule._id);
      expect(updated?.prioridade).toBe(NEW_PRIORITY);
    });

    it('should toggle rule active status', async () => {
      const rule = await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'UBER',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const response = await fastify.inject({
        method: 'PUT',
        url: `/regras-categorizacao/${rule._id}`,
        payload: {
          ativo: false,
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const updated = await RegraCategorizacaoModel.findById(rule._id);
      expect(updated?.ativo).toBe(false);
    });

    it('should enforce user isolation', async () => {
      const otherUser = await UsuarioModel.create({
        nome: 'Other User 2',
        email: 'other2-regras@example.com',
        senha: 'senha123',
        pinHash: 'hash123',
        pinSalt: 'salt123',
      });

      const rule = await RegraCategorizacaoModel.create({
        usuarioId: otherUser._id,
        padrao: 'SECRET',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const response = await fastify.inject({
        method: 'PUT',
        url: `/regras-categorizacao/${rule._id}`,
        payload: {
          padrao: 'HACKED',
        },
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(403);
    });
  });

  describe('DELETE /regras-categorizacao/:id', () => {
    it('should delete rule', async () => {
      const rule = await RegraCategorizacaoModel.create({
        usuarioId,
        padrao: 'UBER',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const response = await fastify.inject({
        method: 'DELETE',
        url: `/regras-categorizacao/${rule._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);

      const deleted = await RegraCategorizacaoModel.findById(rule._id);
      expect(deleted).toBeNull();
    });

    it('should enforce user isolation', async () => {
      const otherUser = await UsuarioModel.create({
        nome: 'Other User 3',
        email: 'other3-regras@example.com',
        senha: 'senha123',
        pinHash: 'hash123',
        pinSalt: 'salt123',
      });

      const rule = await RegraCategorizacaoModel.create({
        usuarioId: otherUser._id,
        padrao: 'SECRET',
        categoriaId: categoriaTransporteId,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const response = await fastify.inject({
        method: 'DELETE',
        url: `/regras-categorizacao/${rule._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(403);

      const stillExists = await RegraCategorizacaoModel.findById(rule._id);
      expect(stillExists).not.toBeNull();
    });

    it('should return 404 for non-existent rule', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await fastify.inject({
        method: 'DELETE',
        url: `/regras-categorizacao/${fakeId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(404);
    });
  });
});
