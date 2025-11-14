import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../models/categoria.model';
import { RegraCategorizacaoModel } from '../models/regra-categorizacao.model';
import type { CategoriaId, UsuarioId } from '../models/types/branded-ids';
import { inferCategory, inferCategoryBatch } from './categorization.service';

describe('Categorization Service', () => {
  const USUARIO_ID = new Types.ObjectId() as UsuarioId;
  let CATEGORIA_TRANSPORTE_ID: CategoriaId;
  let CATEGORIA_ALIMENTACAO_ID: CategoriaId;
  let CATEGORIA_OUTROS_ID: CategoriaId;

  beforeEach(async () => {
    const transporteCategoria = await CategoriaModel.create({
      nome: 'Transporte',
      descricao: 'Despesas com transporte',
      cor: '#FF0000',
      usuarioId: USUARIO_ID,
      ativo: true,
    });
    CATEGORIA_TRANSPORTE_ID = transporteCategoria._id;

    const alimentacaoCategoria = await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Despesas com alimentação',
      cor: '#00FF00',
      usuarioId: USUARIO_ID,
      ativo: true,
    });
    CATEGORIA_ALIMENTACAO_ID = alimentacaoCategoria._id;

    const outrosCategoria = await CategoriaModel.create({
      nome: 'Outros',
      descricao: 'Outras despesas',
      cor: '#0000FF',
      usuarioId: USUARIO_ID,
      ativo: true,
    });
    CATEGORIA_OUTROS_ID = outrosCategoria._id;
  });

  afterEach(async () => {
    await CategoriaModel.deleteMany({});
    await RegraCategorizacaoModel.deleteMany({});
  });

  describe('inferCategory', () => {
    it('should categorize with custom rule (contains)', async () => {
      const regra = await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER',
        categoriaId: CATEGORIA_TRANSPORTE_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const result = await inferCategory('UBER *TRIP', USUARIO_ID);

      expect(result.categoriaId?.toString()).toBe(CATEGORIA_TRANSPORTE_ID.toString());
      expect(result.fonte).toBe('custom');
      expect(result.regraCategorizacaoId?.toString()).toBe(regra._id.toString());
    });

    it('should categorize with custom rule (exact match)', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'Netflix',
        categoriaId: CATEGORIA_OUTROS_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'exato',
      });

      const result = await inferCategory('Netflix', USUARIO_ID);

      expect(result.categoriaId?.toString()).toBe(CATEGORIA_OUTROS_ID.toString());
      expect(result.fonte).toBe('custom');
    });

    it('should not match exact rule with partial string', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'Netflix',
        categoriaId: CATEGORIA_OUTROS_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'exato',
      });

      const result = await inferCategory('Netflix Brasil', USUARIO_ID);

      expect(result.categoriaId).toBeNull();
      expect(result.fonte).toBe('nenhuma');
    });

    it('should categorize with custom rule (regex)', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: '^(IFOOD|RAPPI|UBER\\s*EATS)',
        categoriaId: CATEGORIA_ALIMENTACAO_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'regex',
      });

      const result1 = await inferCategory('IFOOD PEDIDO', USUARIO_ID);
      expect(result1.categoriaId?.toString()).toBe(CATEGORIA_ALIMENTACAO_ID.toString());
      expect(result1.fonte).toBe('custom');

      const result2 = await inferCategory('UBER EATS DELIVERY', USUARIO_ID);
      expect(result2.categoriaId?.toString()).toBe(CATEGORIA_ALIMENTACAO_ID.toString());
      expect(result2.fonte).toBe('custom');
    });

    it('should prioritize higher priority rules', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER',
        categoriaId: CATEGORIA_TRANSPORTE_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER EATS',
        categoriaId: CATEGORIA_ALIMENTACAO_ID,
        prioridade: 10,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const result = await inferCategory('UBER EATS DELIVERY', USUARIO_ID);

      expect(result.categoriaId?.toString()).toBe(CATEGORIA_ALIMENTACAO_ID.toString());
      expect(result.fonte).toBe('custom');
    });

    it('should prioritize more specific rules when priority is equal', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER',
        categoriaId: CATEGORIA_TRANSPORTE_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER EATS',
        categoriaId: CATEGORIA_ALIMENTACAO_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const result = await inferCategory('UBER EATS DELIVERY', USUARIO_ID);

      expect(result.categoriaId?.toString()).toBe(CATEGORIA_ALIMENTACAO_ID.toString());
      expect(result.fonte).toBe('custom');
    });

    it('should fall back to default patterns when no custom rule matches', async () => {
      const result = await inferCategory('UBER TRIP', USUARIO_ID);

      expect(result.categoriaId?.toString()).toBe(CATEGORIA_TRANSPORTE_ID.toString());
      expect(result.fonte).toBe('default');
      expect(result.regraCategorizacaoId).toBeUndefined();
    });

    it('should return nenhuma when no rule matches', async () => {
      const result = await inferCategory('LOJA DESCONHECIDA ABC123', USUARIO_ID);

      expect(result.categoriaId).toBeNull();
      expect(result.fonte).toBe('nenhuma');
      expect(result.regraCategorizacaoId).toBeUndefined();
    });

    it('should ignore inactive custom rules', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER',
        categoriaId: CATEGORIA_OUTROS_ID,
        prioridade: 100,
        ativo: false,
        tipoCorrespondencia: 'contém',
      });

      const result = await inferCategory('UBER TRIP', USUARIO_ID);

      expect(result.categoriaId?.toString()).toBe(CATEGORIA_TRANSPORTE_ID.toString());
      expect(result.fonte).toBe('default');
    });

    it('should handle invalid regex gracefully', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: '[a-z',
        categoriaId: CATEGORIA_OUTROS_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'regex',
      });

      const result = await inferCategory('test description', USUARIO_ID);

      expect(result.categoriaId).toBeNull();
      expect(result.fonte).toBe('nenhuma');
    });
  });

  describe('inferCategoryBatch', () => {
    it('should categorize multiple transactions efficiently', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'UBER',
        categoriaId: CATEGORIA_TRANSPORTE_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const transacoes = [
        { descricao: 'UBER TRIP' },
        { descricao: 'IFOOD PEDIDO' },
        { descricao: 'LOJA DESCONHECIDA' },
      ];

      const results = await inferCategoryBatch(transacoes, USUARIO_ID);

      expect(results).toHaveLength(3);
      expect(results[0].categoriaId?.toString()).toBe(CATEGORIA_TRANSPORTE_ID.toString());
      expect(results[0].fonte).toBe('custom');
      expect(results[1].categoriaId?.toString()).toBe(CATEGORIA_ALIMENTACAO_ID.toString());
      expect(results[1].fonte).toBe('default');
      expect(results[2].categoriaId).toBeNull();
      expect(results[2].fonte).toBe('nenhuma');
    });

    it('should query custom rules only once for batch', async () => {
      await RegraCategorizacaoModel.create({
        usuarioId: USUARIO_ID,
        padrao: 'TESTE',
        categoriaId: CATEGORIA_OUTROS_ID,
        prioridade: 0,
        ativo: true,
        tipoCorrespondencia: 'contém',
      });

      const transacoes = Array.from({ length: 100 }, (_, i) => ({
        descricao: `TESTE ${i}`,
      }));

      const results = await inferCategoryBatch(transacoes, USUARIO_ID);

      expect(results).toHaveLength(100);
      expect(results.every((r) => r.fonte === 'custom')).toBe(true);
    });
  });
});
