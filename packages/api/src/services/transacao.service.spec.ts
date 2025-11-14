import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import type {
  CartaoId,
  CategoriaId,
  ContaId,
  TransacaoId,
  UsuarioId,
} from '../models/types/branded-ids';
import {
  type CreateTransacaoInput,
  calculateParcelas,
  generateRecorrencias,
  getStatusInicial,
  validateDescricao,
  validateMeioPagamento,
  validateParcelas,
  validateTransacao,
  validateTransferencia,
  validateValor,
} from './transacao.service';

describe('transacao.service', () => {
  let mockUsuarioId: UsuarioId;
  let mockCategoriaId: CategoriaId;
  let mockContaId: ContaId;
  let mockCartaoId: CartaoId;
  let mockTransacaoId: TransacaoId;

  beforeEach(() => {
    mockUsuarioId = new Types.ObjectId() as UsuarioId;
    mockCategoriaId = new Types.ObjectId() as CategoriaId;
    mockContaId = new Types.ObjectId() as ContaId;
    mockCartaoId = new Types.ObjectId() as CartaoId;
    mockTransacaoId = new Types.ObjectId() as TransacaoId;
  });

  describe('validateValor', () => {
    it('should accept valid valor', () => {
      const VALOR_VALIDO = 100.5;

      const result = validateValor(VALOR_VALIDO);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept minimum valor', () => {
      const VALOR_MINIMO = 0.01;

      const result = validateValor(VALOR_MINIMO);

      expect(result.valid).toBe(true);
    });

    it('should reject zero valor', () => {
      const VALOR_ZERO = 0;

      const result = validateValor(VALOR_ZERO);

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('valor');
    });

    it('should reject negative valor', () => {
      const VALOR_NEGATIVO = -10;

      const result = validateValor(VALOR_NEGATIVO);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('valor');
    });

    it('should accept large valor', () => {
      const VALOR_GRANDE = 1000000;

      const result = validateValor(VALOR_GRANDE);

      expect(result.valid).toBe(true);
    });
  });

  describe('validateDescricao', () => {
    it('should accept valid descricao', () => {
      const DESCRICAO_VALIDA = 'Compra supermercado';

      const result = validateDescricao(DESCRICAO_VALIDA);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept minimum length descricao', () => {
      const DESCRICAO_MINIMA = 'AB';

      const result = validateDescricao(DESCRICAO_MINIMA);

      expect(result.valid).toBe(true);
    });

    it('should accept maximum length descricao', () => {
      const DESCRICAO_MAXIMA = 'A'.repeat(200);

      const result = validateDescricao(DESCRICAO_MAXIMA);

      expect(result.valid).toBe(true);
    });

    it('should reject too short descricao', () => {
      const DESCRICAO_CURTA = 'A';

      const result = validateDescricao(DESCRICAO_CURTA);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('descricao');
    });

    it('should reject too long descricao', () => {
      const DESCRICAO_LONGA = 'A'.repeat(201);

      const result = validateDescricao(DESCRICAO_LONGA);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('descricao');
    });

    it('should trim descricao before validation', () => {
      const DESCRICAO_COM_ESPACOS = '  Valid  ';

      const result = validateDescricao(DESCRICAO_COM_ESPACOS);

      expect(result.valid).toBe(true);
    });
  });

  describe('validateParcelas', () => {
    it('should accept valid numero de parcelas', () => {
      const PARCELAS_VALIDAS = 12;

      const result = validateParcelas(PARCELAS_VALIDAS);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept minimum parcelas', () => {
      const PARCELAS_MINIMAS = 2;

      const result = validateParcelas(PARCELAS_MINIMAS);

      expect(result.valid).toBe(true);
    });

    it('should accept maximum parcelas', () => {
      const PARCELAS_MAXIMAS = 120;

      const result = validateParcelas(PARCELAS_MAXIMAS);

      expect(result.valid).toBe(true);
    });

    it('should reject parcelas menor que 2', () => {
      const PARCELAS_INVALIDAS = 1;

      const result = validateParcelas(PARCELAS_INVALIDAS);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('numeroParcelas');
    });

    it('should reject parcelas maior que 120', () => {
      const PARCELAS_EXCESSIVAS = 121;

      const result = validateParcelas(PARCELAS_EXCESSIVAS);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('numeroParcelas');
    });
  });

  describe('validateMeioPagamento', () => {
    it('should accept dinheiro without conta or cartao', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId: mockCategoriaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(true);
    });

    it('should reject dinheiro with conta', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId: mockCategoriaId,
        contaId: mockContaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('contaId');
    });

    it('should require conta for pix', () => {
      const input: CreateTransacaoInput = {
        descricao: 'PIX',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId: mockCategoriaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('contaId');
    });

    it('should accept pix with conta', () => {
      const input: CreateTransacaoInput = {
        descricao: 'PIX',
        valor: 50,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId: mockCategoriaId,
        contaId: mockContaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(true);
    });

    it('should require cartao for meio cartao', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra cartão',
        valor: 200,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: mockCategoriaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('cartaoId');
    });

    it('should accept cartao with cartaoId', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra cartão',
        valor: 200,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: mockCategoriaId,
        cartaoId: mockCartaoId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(true);
    });

    it('should reject saque as receita', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Saque',
        valor: 100,
        data: new Date(),
        tipo: 'receita',
        meioPagamento: 'saque',
        categoriaId: mockCategoriaId,
        contaId: mockContaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          field: 'tipo',
        })
      );
    });

    it('should accept saque as despesa with conta', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Saque',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'saque',
        categoriaId: mockCategoriaId,
        contaId: mockContaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(true);
    });

    it('should reject parcelamento for dinheiro', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId: mockCategoriaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: true,
        numeroParcelas: 3,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          field: 'parcelada',
        })
      );
    });

    it('should accept parcelamento for cartao', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra parcelada',
        valor: 300,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: mockCategoriaId,
        cartaoId: mockCartaoId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: true,
        numeroParcelas: 3,
      };

      const result = validateMeioPagamento(input);

      expect(result.valid).toBe(true);
    });
  });

  describe('validateTransferencia', () => {
    it('should accept valid transferencia', () => {
      const contaOrigemId = new Types.ObjectId() as ContaId;
      const contaDestinoId = new Types.ObjectId() as ContaId;

      const result = validateTransferencia(contaOrigemId, contaDestinoId);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject transferencia without origem', () => {
      const contaDestinoId = new Types.ObjectId() as ContaId;

      const result = validateTransferencia(undefined, contaDestinoId);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('contaId');
    });

    it('should reject transferencia without destino', () => {
      const contaOrigemId = new Types.ObjectId() as ContaId;

      const result = validateTransferencia(contaOrigemId, undefined);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('contaDestinoId');
    });

    it('should reject transferencia to same account', () => {
      const contaId = new Types.ObjectId() as ContaId;

      const result = validateTransferencia(contaId, contaId);

      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe('contaDestinoId');
    });
  });

  describe('validateTransacao', () => {
    it('should accept valid transacao', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra válida',
        valor: 100,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'dinheiro',
        categoriaId: mockCategoriaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateTransacao(input);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject transacao with multiple errors', () => {
      const input: CreateTransacaoInput = {
        descricao: 'A',
        valor: -10,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId: mockCategoriaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateTransacao(input);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });

    it('should validate transferencia rules', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Transferência',
        valor: 100,
        data: new Date(),
        tipo: 'transferencia',
        meioPagamento: 'pix',
        categoriaId: mockCategoriaId,
        contaId: mockContaId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: false,
      };

      const result = validateTransacao(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          field: 'contaDestinoId',
        })
      );
    });

    it('should require numeroParcelas when parcelada', () => {
      const input: CreateTransacaoInput = {
        descricao: 'Compra parcelada',
        valor: 300,
        data: new Date(),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: mockCategoriaId,
        cartaoId: mockCartaoId,
        usuarioId: mockUsuarioId,
        recorrente: false,
        parcelada: true,
      };

      const result = validateTransacao(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({
          field: 'numeroParcelas',
        })
      );
    });
  });

  describe('getStatusInicial', () => {
    it('should return efetivada for dinheiro', () => {
      const MEIO_DINHEIRO = 'dinheiro';

      const status = getStatusInicial(MEIO_DINHEIRO);

      expect(status).toBe('efetivada');
    });

    it('should return efetivada for pix', () => {
      const MEIO_PIX = 'pix';

      const status = getStatusInicial(MEIO_PIX);

      expect(status).toBe('efetivada');
    });

    it('should return pendente for cartao', () => {
      const MEIO_CARTAO = 'cartao';

      const status = getStatusInicial(MEIO_CARTAO);

      expect(status).toBe('pendente');
    });

    it('should return pendente for boleto', () => {
      const MEIO_BOLETO = 'boleto';

      const status = getStatusInicial(MEIO_BOLETO);

      expect(status).toBe('pendente');
    });
  });

  describe('calculateParcelas', () => {
    it('should calculate parcelas with equal values', () => {
      const VALOR_TOTAL = 300;
      const NUM_PARCELAS = 3;
      const DATA_INICIAL = new Date('2025-01-01');

      const parcelas = calculateParcelas(mockTransacaoId, VALOR_TOTAL, NUM_PARCELAS, DATA_INICIAL);

      expect(parcelas).toHaveLength(NUM_PARCELAS);
      expect(parcelas[0].numero).toBe(1);
      expect(parcelas[1].numero).toBe(2);
      expect(parcelas[2].numero).toBe(3);

      const somaValores = parcelas.reduce((sum, p) => sum + p.valor, 0);
      expect(somaValores).toBe(VALOR_TOTAL);
    });

    it('should handle remainder in first parcela', () => {
      const VALOR_TOTAL = 100;
      const NUM_PARCELAS = 3;
      const DATA_INICIAL = new Date('2025-01-01');

      const parcelas = calculateParcelas(mockTransacaoId, VALOR_TOTAL, NUM_PARCELAS, DATA_INICIAL);

      const somaValores = Math.round(parcelas.reduce((sum, p) => sum + p.valor, 0) * 100) / 100;
      expect(somaValores).toBe(VALOR_TOTAL);
      expect(parcelas[0].valor).toBeGreaterThanOrEqual(parcelas[1].valor);
    });

    it('should increment months correctly', () => {
      const VALOR_TOTAL = 120;
      const NUM_PARCELAS = 12;
      const DATA_INICIAL = new Date('2025-01-15');

      const parcelas = calculateParcelas(mockTransacaoId, VALOR_TOTAL, NUM_PARCELAS, DATA_INICIAL);

      expect(parcelas[0].dataVencimento.getMonth()).toBe(0);
      expect(parcelas[1].dataVencimento.getMonth()).toBe(1);
      expect(parcelas[11].dataVencimento.getMonth()).toBe(11);
    });

    it('should calculate 48 parcelas correctly', () => {
      const VALOR_TOTAL = 4800;
      const NUM_PARCELAS = 48;
      const DATA_INICIAL = new Date('2025-01-01');

      const parcelas = calculateParcelas(mockTransacaoId, VALOR_TOTAL, NUM_PARCELAS, DATA_INICIAL);

      expect(parcelas).toHaveLength(NUM_PARCELAS);
      expect(parcelas[47].numero).toBe(48);

      const somaValores = parcelas.reduce((sum, p) => sum + p.valor, 0);
      expect(somaValores).toBe(VALOR_TOTAL);
    });

    it('should link all parcelas to transacao', () => {
      const VALOR_TOTAL = 600;
      const NUM_PARCELAS = 6;
      const DATA_INICIAL = new Date('2025-01-01');

      const parcelas = calculateParcelas(mockTransacaoId, VALOR_TOTAL, NUM_PARCELAS, DATA_INICIAL);

      for (const parcela of parcelas) {
        expect(parcela.transacaoId).toBe(mockTransacaoId);
      }
    });
  });

  describe('generateRecorrencias', () => {
    it('should generate recorrencias for specified months', () => {
      const NUM_MESES = 6;
      const DATA_BASE = new Date('2025-01-01');
      const input: CreateTransacaoInput = {
        descricao: 'Aluguel',
        valor: 1000,
        data: DATA_BASE,
        tipo: 'despesa',
        meioPagamento: 'pix',
        categoriaId: mockCategoriaId,
        contaId: mockContaId,
        usuarioId: mockUsuarioId,
        recorrente: true,
        parcelada: false,
      };

      const recorrencias = generateRecorrencias(input, NUM_MESES);

      expect(recorrencias).toHaveLength(NUM_MESES);
      expect(recorrencias[0].data.getMonth()).toBe(DATA_BASE.getMonth());
      expect(recorrencias[5].data.getMonth()).toBe((DATA_BASE.getMonth() + 5) % 12);
    });

    it('should maintain same valor for all recorrencias', () => {
      const NUM_MESES = 12;
      const VALOR_ESPERADO = 500;
      const input: CreateTransacaoInput = {
        descricao: 'Academia',
        valor: VALOR_ESPERADO,
        data: new Date('2025-01-01'),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: mockCategoriaId,
        cartaoId: mockCartaoId,
        usuarioId: mockUsuarioId,
        recorrente: true,
        parcelada: false,
      };

      const recorrencias = generateRecorrencias(input, NUM_MESES);

      for (const rec of recorrencias) {
        expect(rec.valor).toBe(VALOR_ESPERADO);
      }
    });

    it('should maintain same categoria for all recorrencias', () => {
      const NUM_MESES = 3;
      const input: CreateTransacaoInput = {
        descricao: 'Streaming',
        valor: 30,
        data: new Date('2025-01-01'),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        categoriaId: mockCategoriaId,
        cartaoId: mockCartaoId,
        usuarioId: mockUsuarioId,
        recorrente: true,
        parcelada: false,
      };

      const recorrencias = generateRecorrencias(input, NUM_MESES);

      for (const rec of recorrencias) {
        expect(rec.categoriaId).toBe(mockCategoriaId);
      }
    });
  });
});
