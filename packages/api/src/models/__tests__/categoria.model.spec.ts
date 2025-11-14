import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../categoria.model';
import type { UsuarioId } from '../types/branded-ids';
import { UsuarioModel } from '../usuario.model';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test';

describe('CategoriaModel', () => {
  let usuarioId: UsuarioId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'categoria-test@example.com',
      senha: 'senha123',
    });
    usuarioId = usuario._id as UsuarioId;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await CategoriaModel.deleteMany({});
  });

  describe('Happy Path', () => {
    it('should create a valid categoria', async () => {
      const categoriaData = {
        nome: 'Alimentação',
        descricao: 'Compras de alimentos e refeições',
        usuarioId,
      };

      const categoria = await CategoriaModel.create(categoriaData);

      expect(categoria._id).toBeDefined();
      expect(categoria.nome).toBe(categoriaData.nome);
      expect(categoria.descricao).toBe(categoriaData.descricao);
      expect(categoria.padrao).toBe(false);
      expect(categoria.isDefault).toBe(false);
    });

    it('should create categoria padrão', async () => {
      const categoria = await CategoriaModel.create({
        nome: 'Salário',
        descricao: 'Salários e rendimentos mensais',
        padrao: true,
      });

      expect(categoria.padrao).toBe(true);
      expect(categoria.usuarioId).toBeUndefined();
    });

    it('should create categoria with isDefault flag', async () => {
      const categoria = await CategoriaModel.create({
        nome: 'Não Categorizado',
        descricao: 'Categoria padrão para transações sem categoria',
        padrao: true,
        isDefault: true,
      });

      expect(categoria.isDefault).toBe(true);
      expect(categoria.padrao).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should allow categoria with short nome (2 chars)', async () => {
      const categoria = await CategoriaModel.create({
        nome: 'Ab',
        descricao: 'Test categoria with minimum nome length',
        usuarioId,
      });

      expect(categoria.nome).toBe('Ab');
    });

    it('should fail with nome too short (1 char)', async () => {
      await expect(
        CategoriaModel.create({
          nome: 'A',
          descricao: 'Test',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with descricao too short', async () => {
      await expect(
        CategoriaModel.create({
          nome: 'Test',
          descricao: 'A',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should create multiple categorias for same user', async () => {
      const cat1 = await CategoriaModel.create({
        nome: 'Categoria 1',
        descricao: 'Primeira categoria',
        usuarioId,
      });

      const cat2 = await CategoriaModel.create({
        nome: 'Categoria 2',
        descricao: 'Segunda categoria',
        usuarioId,
      });

      expect(cat1._id).not.toEqual(cat2._id);
      expect(cat1.usuarioId).toEqual(cat2.usuarioId);
    });
  });

  describe('Error Conditions', () => {
    it('should fail when nome is missing', async () => {
      await expect(
        CategoriaModel.create({
          descricao: 'Test',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail when descricao is missing', async () => {
      await expect(
        CategoriaModel.create({
          nome: 'Test',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with empty nome', async () => {
      await expect(
        CategoriaModel.create({
          nome: '',
          descricao: 'Test',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with empty descricao', async () => {
      await expect(
        CategoriaModel.create({
          nome: 'Test',
          descricao: '',
          usuarioId,
        })
      ).rejects.toThrow();
    });
  });
});
