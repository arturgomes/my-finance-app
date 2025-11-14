import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ContaModel } from '../conta.model';
import type { UsuarioId } from '../types/branded-ids';
import { UsuarioModel } from '../usuario.model';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test';

describe('ContaModel', () => {
  let usuarioId: UsuarioId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'conta-test@example.com',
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
    await ContaModel.deleteMany({});
  });

  describe('Happy Path', () => {
    it('should create a valid conta', async () => {
      const contaData = {
        nome: 'Conta Corrente',
        tipo: 'corrente' as const,
        saldoInicial: 1000,
        saldoAtual: 1000,
        banco: 'Banco do Brasil',
        cor: '#FF5733',
        usuarioId,
      };

      const conta = await ContaModel.create(contaData);

      expect(conta._id).toBeDefined();
      expect(conta.nome).toBe(contaData.nome);
      expect(conta.tipo).toBe(contaData.tipo);
      expect(conta.saldoInicial).toBe(contaData.saldoInicial);
      expect(conta.saldoAtual).toBe(contaData.saldoAtual);
      expect(conta.banco).toBe(contaData.banco);
      expect(conta.cor).toBe(contaData.cor);
      expect(conta.ativo).toBe(true);
      expect(conta.createdAt).toBeInstanceOf(Date);
    });

    it('should default saldoAtual to 0', async () => {
      const conta = await ContaModel.create({
        nome: 'Nova Conta',
        tipo: 'poupanca',
        banco: 'Banco',
        cor: '#00FF00',
        usuarioId,
      });

      expect(conta.saldoAtual).toBe(0);
    });

    it('should default ativo to true', async () => {
      const conta = await ContaModel.create({
        nome: 'Conta Teste',
        tipo: 'investimento',
        banco: 'Banco',
        cor: '#0000FF',
        usuarioId,
      });

      expect(conta.ativo).toBe(true);
    });

    it('should default cor to #6366F1', async () => {
      const conta = await ContaModel.create({
        nome: 'Conta Sem Cor',
        tipo: 'corrente',
        banco: 'Banco',
        usuarioId,
      });

      expect(conta.cor).toBe('#6366F1');
    });
  });

  describe('Edge Cases', () => {
    it('should fail with nome less than 2 characters', async () => {
      await expect(
        ContaModel.create({
          nome: 'C',
          tipo: 'corrente',
          banco: 'Banco',
          cor: '#FF0000',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with invalid tipo', async () => {
      await expect(
        ContaModel.create({
          nome: 'Conta',
          tipo: 'invalido' as unknown as 'corrente',
          banco: 'Banco',
          cor: '#FF0000',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail with invalid cor format', async () => {
      await expect(
        ContaModel.create({
          nome: 'Conta',
          tipo: 'corrente',
          banco: 'Banco',
          cor: 'FF0000',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should accept all valid tipo values', async () => {
      const tipos = ['corrente', 'poupanca', 'investimento', 'dinheiro', 'outro'] as const;

      for (const tipo of tipos) {
        const conta = await ContaModel.create({
          nome: `Conta ${tipo}`,
          tipo,
          banco: 'Banco',
          cor: '#AABBCC',
          usuarioId,
        });

        expect(conta.tipo).toBe(tipo);
      }
    });

    it('should accept lowercase and uppercase hex colors', async () => {
      const cores = ['#AABBCC', '#aabbcc', '#A0B1C2'];

      for (const cor of cores) {
        const conta = await ContaModel.create({
          nome: `Conta ${cor}`,
          tipo: 'corrente',
          banco: 'Banco',
          cor,
          usuarioId,
        });

        expect(conta.cor).toBe(cor);
      }
    });
  });

  describe('Error Conditions', () => {
    it('should fail when usuarioId is missing', async () => {
      await expect(
        ContaModel.create({
          nome: 'Conta',
          tipo: 'corrente',
          banco: 'Banco',
          cor: '#FF0000',
        })
      ).rejects.toThrow();
    });

    it('should fail when nome is missing', async () => {
      await expect(
        ContaModel.create({
          tipo: 'corrente',
          banco: 'Banco',
          cor: '#FF0000',
          usuarioId,
        })
      ).rejects.toThrow();
    });

    it('should fail when tipo is missing', async () => {
      await expect(
        ContaModel.create({
          nome: 'Conta',
          banco: 'Banco',
          cor: '#FF0000',
          usuarioId,
        })
      ).rejects.toThrow();
    });
  });
});
