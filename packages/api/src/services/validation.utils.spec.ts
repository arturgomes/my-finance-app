import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CartaoModel } from '../models/cartao.model';
import { ContaModel } from '../models/conta.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CartaoId, ContaId, UsuarioId } from '../models/types/branded-ids';
import { UsuarioModel } from '../models/usuario.model';
import { canDeleteCartao, canDeleteConta } from './validation.utils';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test';

describe('Validation Utils', () => {
  let usuarioId: UsuarioId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'validation-test@example.com',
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
    await CartaoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
  });

  describe('canDeleteConta', () => {
    it('should return true when conta has no transactions', async () => {
      const conta = await ContaModel.create({
        nome: 'Conta Teste',
        tipo: 'corrente',
        banco: 'Banco',
        cor: '#FF0000',
        usuarioId,
      });

      const result = await canDeleteConta(conta._id as ContaId);

      expect(result).toBe(true);
    });

    it('should return false when conta has transactions', async () => {
      const conta = await ContaModel.create({
        nome: 'Conta com Transações',
        tipo: 'corrente',
        banco: 'Banco',
        cor: '#00FF00',
        usuarioId,
      });

      await TransacaoModel.create({
        descricao: 'Transação Teste',
        valor: 100,
        data: new Date(),
        tipo: 'receita',
        meioPagamento: 'dinheiro',
        categoriaId: new mongoose.Types.ObjectId(),
        contaId: conta._id,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const result = await canDeleteConta(conta._id as ContaId);

      expect(result).toBe(false);
    });

    it('should return false when conta is used as destination in transfers', async () => {
      const contaOrigem = await ContaModel.create({
        nome: 'Conta Origem',
        tipo: 'corrente',
        banco: 'Banco',
        cor: '#0000FF',
        usuarioId,
      });

      const contaDestino = await ContaModel.create({
        nome: 'Conta Destino',
        tipo: 'poupanca',
        banco: 'Banco',
        cor: '#FF00FF',
        usuarioId,
      });

      await TransacaoModel.create({
        descricao: 'Transferência',
        valor: 200,
        data: new Date(),
        tipo: 'transferencia',
        meioPagamento: 'pix',
        categoriaId: new mongoose.Types.ObjectId(),
        contaId: contaOrigem._id,
        contaDestinoId: contaDestino._id,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const result = await canDeleteConta(contaDestino._id as ContaId);

      expect(result).toBe(false);
    });
  });

  describe('canDeleteCartao', () => {
    it('should return true when cartao has no transactions', async () => {
      const cartao = await CartaoModel.create({
        nome: 'Cartão Teste',
        tipo: 'credito',
        bandeira: 'visa',
        ultimosDigitos: '1234',
        limite: 1000,
        diaFechamento: 10,
        diaVencimento: 20,
        usuarioId,
      });

      const result = await canDeleteCartao(cartao._id as CartaoId);

      expect(result).toBe(true);
    });

    it('should return false when cartao has transactions', async () => {
      const conta = await ContaModel.create({
        nome: 'Conta',
        tipo: 'corrente',
        banco: 'Banco',
        cor: '#AABBCC',
        usuarioId,
      });

      const cartao = await CartaoModel.create({
        nome: 'Cartão com Transações',
        tipo: 'credito',
        bandeira: 'mastercard',
        ultimosDigitos: '5678',
        limite: 2000,
        diaFechamento: 15,
        diaVencimento: 25,
        usuarioId,
      });

      await TransacaoModel.create({
        descricao: 'Compra no Cartão',
        valor: 150,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: new mongoose.Types.ObjectId(),
        contaId: conta._id,
        cartaoId: cartao._id,
        usuarioId,
        status: 'efetivada',
        recorrente: false,
        parcelada: false,
        tags: [],
        anexos: [],
      });

      const result = await canDeleteCartao(cartao._id as CartaoId);

      expect(result).toBe(false);
    });

    it('should return false when cartao has open invoice (faturaAtual > 0)', async () => {
      const cartao = await CartaoModel.create({
        nome: 'Cartão com Fatura',
        tipo: 'credito',
        bandeira: 'elo',
        ultimosDigitos: '9999',
        limite: 3000,
        diaFechamento: 5,
        diaVencimento: 15,
        faturaAtual: 500,
        usuarioId,
      });

      const result = await canDeleteCartao(cartao._id as CartaoId);

      expect(result).toBe(false);
    });
  });
});
