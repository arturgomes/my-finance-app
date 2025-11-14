import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CartaoModel } from '../cartao.model';
import type { UsuarioId } from '../types/branded-ids';
import { UsuarioModel } from '../usuario.model';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test';

describe('CartaoModel', () => {
  let usuarioId: UsuarioId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'cartao-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await CartaoModel.deleteMany({});
  });

  describe('Happy Path', () => {
    it('should create a valid cartao', async () => {
      const cartaoData = {
        nome: 'Cartão Visa',
        tipo: 'credito' as const,
        bandeira: 'visa' as const,
        ultimosDigitos: '1234',
        limite: 5000,
        diaFechamento: 10,
        diaVencimento: 20,
        usuarioId,
      };

      const cartao = await CartaoModel.create(cartaoData);

      expect(cartao._id).toBeDefined();
      expect(cartao.nome).toBe(cartaoData.nome);
      expect(cartao.tipo).toBe(cartaoData.tipo);
      expect(cartao.bandeira).toBe(cartaoData.bandeira);
      expect(cartao.ultimosDigitos).toBe(cartaoData.ultimosDigitos);
      expect(cartao.limite).toBe(cartaoData.limite);
      expect(cartao.diaFechamento).toBe(cartaoData.diaFechamento);
      expect(cartao.diaVencimento).toBe(cartaoData.diaVencimento);
      expect(cartao.ativo).toBe(true);
    });

    it('should accept all valid bandeiras', async () => {
      const bandeiras = ['visa', 'mastercard', 'elo', 'amex', 'hipercard', 'outro'] as const;

      for (const bandeira of bandeiras) {
        const cartao = await CartaoModel.create({
          nome: `Cartão ${bandeira}`,
          tipo: 'credito' as const,
          bandeira,
          ultimosDigitos: '9999',
          limite: 1000,
          diaFechamento: 15,
          diaVencimento: 25,
          usuarioId,
        });

        expect(cartao.bandeira).toBe(bandeira);
      }
    });

    it('should accept all valid tipos', async () => {
      const tipos = ['credito', 'debito', 'credito_debito'] as const;

      for (const tipo of tipos) {
        const cartao = await CartaoModel.create({
          nome: `Cartão ${tipo}`,
          tipo,
          bandeira: 'visa' as const,
          ultimosDigitos: '5555',
          limite: 1000,
          diaFechamento: 15,
          diaVencimento: 25,
          usuarioId,
        });

        expect(cartao.tipo).toBe(tipo);
      }
    });
  });

  describe('Edge Cases', () => {
    it('should fail with diaFechamento > 31', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '1111',
          limite: 1000,
          diaFechamento: 32,
          diaVencimento: 20,
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with diaFechamento < 1', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '2222',
          limite: 1000,
          diaFechamento: 0,
          diaVencimento: 20,
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with diaVencimento > 31', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '3333',
          limite: 1000,
          diaFechamento: 10,
          diaVencimento: 33,
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail when diaFechamento equals diaVencimento', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '4444',
          limite: 1000,
          diaFechamento: 15,
          diaVencimento: 15,
          usuarioId,
        })
      ).rejects.toThrow('Dia de fechamento não pode ser igual ao dia de vencimento');
    });

    it('should accept limite = 0', async () => {
      const cartao = await CartaoModel.create({
        nome: 'Cartão Sem Limite',
        tipo: 'debito' as const,
        bandeira: 'visa' as const,
        ultimosDigitos: '5555',
        limite: 0,
        diaFechamento: 10,
        diaVencimento: 20,
        usuarioId,
      });

      expect(cartao.limite).toBe(0);
    });

    it('should fail with negative limite', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '6666',
          limite: -1000,
          diaFechamento: 10,
          diaVencimento: 20,
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with invalid bandeira', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'invalido' as any,
          ultimosDigitos: '7777',
          limite: 1000,
          diaFechamento: 10,
          diaVencimento: 20,
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with invalid ultimosDigitos format', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '123',
          limite: 1000,
          diaFechamento: 10,
          diaVencimento: 20,
          usuarioId,
        })
      ).rejects.toThrow();
    });
  });

  describe('Error Conditions', () => {
    it('should fail when usuarioId is missing', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          tipo: 'credito' as const,
          bandeira: 'visa' as const,
          ultimosDigitos: '8888',
          limite: 1000,
          diaFechamento: 10,
          diaVencimento: 20,
        })
      ).rejects.toThrow();
    });

    it('should fail when required fields are missing', async () => {
      await expect(
        CartaoModel.create({
          nome: 'Cartão',
          usuarioId,
        })
      ).rejects.toThrow();
    });
  });
});
