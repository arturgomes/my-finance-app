import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CartaoModel } from '../models/cartao.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CartaoId, UsuarioId } from '../models/types/branded-ids';
import { getConsumoMensalByUsuario } from './cartao.service';

describe('cartao.service', () => {
  describe('getConsumoMensalByUsuario', () => {
    const USUARIO_ID = new Types.ObjectId() as UsuarioId;
    const MES_REFERENCIA = '2025-01';

    beforeEach(() => {
      vi.clearAllMocks();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should return empty array when user has no credit cards', async () => {
      vi.spyOn(CartaoModel, 'find').mockResolvedValue([]);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result).toEqual({
        mes: MES_REFERENCIA,
        cartoes: [],
        totalGeral: 0,
      });
      expect(CartaoModel.find).toHaveBeenCalledWith({ usuarioId: USUARIO_ID });
    });

    it('should calculate monthly consumption for credit card without installments', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        bandeira: 'visa',
        ultimosDigitos: '1234',
        limite: 5000,
        diaFechamento: 10,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);

      const transacaoValor1 = 100.5;
      const transacaoValor2 = 200.75;
      const mockTransacoes = [
        {
          valor: transacaoValor1,
          data: new Date('2025-01-05'),
          status: 'efetivada',
          parcelada: false,
          recorrente: false,
        },
        {
          valor: transacaoValor2,
          data: new Date('2025-01-15'),
          status: 'efetivada',
          parcelada: false,
          recorrente: false,
        },
      ];

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce(mockTransacoes as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      const expectedConsumo = transacaoValor1 + transacaoValor2;
      const expectedPercentual = (expectedConsumo / 5000) * 100;

      expect(result.mes).toBe(MES_REFERENCIA);
      expect(result.cartoes).toHaveLength(1);
      expect(result.cartoes[0]).toMatchObject({
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        bandeira: 'visa',
        ultimosDigitos: '1234',
        limite: 5000,
        consumoMensal: expectedConsumo,
        percentualUtilizado: Math.round(expectedPercentual),
        alertaLimite: false,
      });
      expect(result.totalGeral).toBe(expectedConsumo);
    });

    it('should exclude pending transactions from consumption', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        limite: 5000,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);

      const transacaoEfetivada = 100;
      const mockTransacoes = [
        {
          valor: transacaoEfetivada,
          status: 'efetivada',
          parcelada: false,
          recorrente: false,
        },
      ];

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce(mockTransacoes as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result.cartoes[0].consumoMensal).toBe(transacaoEfetivada);
    });

    it('should calculate installment correctly for the month', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        limite: 5000,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);

      const valorTotal = 1200;
      const numeroParcelas = 3;
      const valorParcela = valorTotal / numeroParcelas;

      const mockTransacoesSimples: any[] = [];
      const mockTransacoesParceladas = [
        {
          valor: valorTotal,
          data: new Date('2024-12-15'),
          status: 'efetivada',
          parcelada: true,
          numeroParcelas,
        },
      ];

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce(mockTransacoesSimples)
        .mockResolvedValueOnce(mockTransacoesParceladas as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result.cartoes[0].consumoMensal).toBe(valorParcela);
    });

    it('should set alertaLimite to true when usage exceeds 80%', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const limite = 1000;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        limite,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);

      const consumoAlto = 850;
      const mockTransacoes = [
        {
          valor: consumoAlto,
          status: 'efetivada',
          parcelada: false,
          recorrente: false,
        },
      ];

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce(mockTransacoes as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result.cartoes[0].alertaLimite).toBe(true);
      expect(result.cartoes[0].percentualUtilizado).toBeGreaterThan(80);
    });

    it('should handle credit card without limit', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Cartão Débito',
        tipo: 'debito',
        limite: undefined,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);

      const consumo = 100;
      const mockTransacoes = [
        {
          valor: consumo,
          status: 'efetivada',
          parcelada: false,
          recorrente: false,
        },
      ];

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce(mockTransacoes as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result.cartoes[0].limite).toBeUndefined();
      expect(result.cartoes[0].percentualUtilizado).toBe(0);
      expect(result.cartoes[0].alertaLimite).toBe(false);
    });

    it('should return zero consumption for month without transactions', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        limite: 5000,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);
      vi.spyOn(TransacaoModel, 'find').mockResolvedValue([]);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result.cartoes[0].consumoMensal).toBe(0);
      expect(result.cartoes[0].percentualUtilizado).toBe(0);
      expect(result.totalGeral).toBe(0);
    });

    it('should include transactions when includeTransacoes is true', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        limite: 5000,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);

      const mockTransacao = {
        _id: new Types.ObjectId(),
        descricao: 'Amazon',
        valor: 100,
        data: new Date('2025-01-05'),
        status: 'efetivada',
        parcelada: false,
        recorrente: false,
        categoriaId: new Types.ObjectId(),
      };

      const mockFindResult = {
        sort: vi.fn().mockResolvedValue([mockTransacao]),
      };

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce([mockTransacao] as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any)
        .mockReturnValueOnce(mockFindResult as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA, true);

      expect(result.cartoes[0].transacoes).toBeDefined();
      expect(result.cartoes[0].transacoes).toHaveLength(1);
      expect(result.cartoes[0].transacoes?.[0]).toMatchObject({
        descricao: 'Amazon',
        valor: 100,
      });
    });

    it('should not include transactions when includeTransacoes is false', async () => {
      const cartaoId = new Types.ObjectId() as CartaoId;
      const mockCartao = {
        _id: cartaoId,
        nome: 'Nubank Gold',
        tipo: 'credito',
        limite: 5000,
      };

      vi.spyOn(CartaoModel, 'find').mockResolvedValue([mockCartao as any]);
      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce([
          { valor: 100, status: 'efetivada', parcelada: false, recorrente: false },
        ] as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA, false);

      expect(result.cartoes[0].transacoes).toBeUndefined();
    });

    it('should calculate total consumption across multiple cards', async () => {
      const cartao1Id = new Types.ObjectId() as CartaoId;
      const cartao2Id = new Types.ObjectId() as CartaoId;

      const mockCartoes = [
        { _id: cartao1Id, nome: 'Cartão 1', tipo: 'credito', limite: 5000 },
        { _id: cartao2Id, nome: 'Cartão 2', tipo: 'credito', limite: 3000 },
      ];

      vi.spyOn(CartaoModel, 'find').mockResolvedValue(mockCartoes as any);

      const consumo1 = 1500;
      const consumo2 = 500;

      vi.spyOn(TransacaoModel, 'find')
        .mockResolvedValueOnce([
          { valor: consumo1, status: 'efetivada', parcelada: false, recorrente: false },
        ] as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([
          { valor: consumo2, status: 'efetivada', parcelada: false, recorrente: false },
        ] as any)
        .mockResolvedValueOnce([] as any)
        .mockResolvedValueOnce([] as any);

      const result = await getConsumoMensalByUsuario(USUARIO_ID, MES_REFERENCIA);

      expect(result.totalGeral).toBe(consumo1 + consumo2);
      expect(result.cartoes).toHaveLength(2);
    });
  });
});
