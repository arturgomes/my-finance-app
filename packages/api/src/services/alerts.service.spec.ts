import { describe, expect, test } from 'vitest';
import {
  type CartaoAlerta,
  calcularSeveridade,
  type ParcelaAlerta,
  verificarLimiteCartao,
  verificarParcelaAtrasada,
} from './alerts.service';

describe('verificarLimiteCartao', () => {
  test('retorna alerta quando limite está acima de 80%', () => {
    const cartao: CartaoAlerta = {
      id: 'cart1',
      nome: 'Cartão Teste',
      faturaAtual: 8000,
      limite: 10000,
    };

    const resultado = verificarLimiteCartao(cartao);

    expect(resultado).not.toBeNull();
    expect(resultado?.tipo).toBe('limite_cartao');
    expect(resultado?.severidade).toBe('alta');
    expect(resultado?.mensagem).toContain('80%');
    expect(resultado?.cartaoId).toBe('cart1');
  });

  test('retorna null quando limite está abaixo de 80%', () => {
    const cartao: CartaoAlerta = {
      id: 'cart1',
      nome: 'Cartão Teste',
      faturaAtual: 5000,
      limite: 10000,
    };

    const resultado = verificarLimiteCartao(cartao);

    expect(resultado).toBeNull();
  });

  test('retorna alerta com severidade crítica quando limite excede 95%', () => {
    const cartao: CartaoAlerta = {
      id: 'cart1',
      nome: 'Cartão Teste',
      faturaAtual: 9600,
      limite: 10000,
    };

    const resultado = verificarLimiteCartao(cartao);

    expect(resultado).not.toBeNull();
    expect(resultado?.severidade).toBe('critica');
  });

  test('retorna null quando não há limite definido', () => {
    const cartao: CartaoAlerta = {
      id: 'cart1',
      nome: 'Cartão Teste',
      faturaAtual: 5000,
      limite: 0,
    };

    const resultado = verificarLimiteCartao(cartao);

    expect(resultado).toBeNull();
  });

  test('retorna alerta quando limite é exatamente 80%', () => {
    const cartao: CartaoAlerta = {
      id: 'cart1',
      nome: 'Cartão Teste',
      faturaAtual: 8000,
      limite: 10000,
    };

    const resultado = verificarLimiteCartao(cartao);

    expect(resultado).not.toBeNull();
    expect(resultado?.severidade).toBe('alta');
  });
});

describe('verificarParcelaAtrasada', () => {
  test('retorna alerta para parcela atrasada há 1 dia', () => {
    const hoje = new Date('2024-01-15');
    const ontem = new Date('2024-01-14');

    const parcela: ParcelaAlerta = {
      id: 'parc1',
      numero: 1,
      valor: 500,
      dataVencimento: ontem,
      emprestimoId: 'emp1',
      emprestimoDescricao: 'Empréstimo Pessoal',
    };

    const resultado = verificarParcelaAtrasada(parcela, hoje);

    expect(resultado).not.toBeNull();
    expect(resultado?.tipo).toBe('parcela_atrasada');
    expect(resultado?.severidade).toBe('alta');
    expect(resultado?.mensagem).toContain('1 dia');
    expect(resultado?.emprestimoId).toBe('emp1');
  });

  test('retorna null para parcela não vencida', () => {
    const hoje = new Date('2024-01-15');
    const amanha = new Date('2024-01-16');

    const parcela: ParcelaAlerta = {
      id: 'parc1',
      numero: 1,
      valor: 500,
      dataVencimento: amanha,
      emprestimoId: 'emp1',
      emprestimoDescricao: 'Empréstimo Pessoal',
    };

    const resultado = verificarParcelaAtrasada(parcela, hoje);

    expect(resultado).toBeNull();
  });

  test('retorna alerta com severidade crítica para atraso maior que 7 dias', () => {
    const hoje = new Date('2024-01-15');
    const atrasada = new Date('2024-01-05');

    const parcela: ParcelaAlerta = {
      id: 'parc1',
      numero: 1,
      valor: 500,
      dataVencimento: atrasada,
      emprestimoId: 'emp1',
      emprestimoDescricao: 'Empréstimo Pessoal',
    };

    const resultado = verificarParcelaAtrasada(parcela, hoje);

    expect(resultado).not.toBeNull();
    expect(resultado?.severidade).toBe('critica');
    expect(resultado?.mensagem).toContain('10 dias');
  });

  test('usa data atual quando não é fornecida', () => {
    const ontem = new Date();
    ontem.setDate(ontem.getDate() - 1);

    const parcela: ParcelaAlerta = {
      id: 'parc1',
      numero: 1,
      valor: 500,
      dataVencimento: ontem,
      emprestimoId: 'emp1',
      emprestimoDescricao: 'Empréstimo Pessoal',
    };

    const resultado = verificarParcelaAtrasada(parcela);

    expect(resultado).not.toBeNull();
  });

  test('considera parcela vencida no mesmo dia', () => {
    const hoje = new Date('2024-01-15T10:00:00');
    const vencimento = new Date('2024-01-15T00:00:00');

    const parcela: ParcelaAlerta = {
      id: 'parc1',
      numero: 1,
      valor: 500,
      dataVencimento: vencimento,
      emprestimoId: 'emp1',
      emprestimoDescricao: 'Empréstimo Pessoal',
    };

    const resultado = verificarParcelaAtrasada(parcela, hoje);

    expect(resultado).toBeNull();
  });
});

describe('calcularSeveridade', () => {
  test('retorna baixa para percentual menor que 60', () => {
    expect(calcularSeveridade(50)).toBe('baixa');
    expect(calcularSeveridade(0)).toBe('baixa');
    expect(calcularSeveridade(59.9)).toBe('baixa');
  });

  test('retorna média para percentual entre 60 e 79', () => {
    expect(calcularSeveridade(60)).toBe('media');
    expect(calcularSeveridade(70)).toBe('media');
    expect(calcularSeveridade(79.9)).toBe('media');
  });

  test('retorna alta para percentual entre 80 e 94', () => {
    expect(calcularSeveridade(80)).toBe('alta');
    expect(calcularSeveridade(90)).toBe('alta');
    expect(calcularSeveridade(94.9)).toBe('alta');
  });

  test('retorna crítica para percentual igual ou maior que 95', () => {
    expect(calcularSeveridade(95)).toBe('critica');
    expect(calcularSeveridade(100)).toBe('critica');
    expect(calcularSeveridade(105)).toBe('critica');
  });
});
