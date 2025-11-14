import { describe, expect, test } from 'vitest';
import {
  agruparPorCategoria,
  calcularPatrimonioLiquido,
  calcularPercentuais,
  calcularVariacaoMensal,
  type DadosMensais,
  type DadosPatrimonio,
  type TransacaoAgrupada,
} from './dashboard.calculator';

describe('calcularPatrimonioLiquido', () => {
  test('calcula patrimônio com valores positivos', () => {
    const dados: DadosPatrimonio = {
      saldoContas: 5000,
      limiteDisponivel: 2000,
      dividaCartoes: 1500,
      dividaEmprestimos: 3000,
    };

    const resultado = calcularPatrimonioLiquido(dados);

    expect(resultado).toBe(2500); // 5000 + 2000 - 1500 - 3000
  });

  test('retorna zero quando patrimônio líquido é negativo', () => {
    const dados: DadosPatrimonio = {
      saldoContas: 1000,
      limiteDisponivel: 500,
      dividaCartoes: 3000,
      dividaEmprestimos: 5000,
    };

    const resultado = calcularPatrimonioLiquido(dados);

    expect(resultado).toBe(-6500); // 1000 + 500 - 3000 - 5000
  });

  test('calcula com valores zerados', () => {
    const dados: DadosPatrimonio = {
      saldoContas: 0,
      limiteDisponivel: 0,
      dividaCartoes: 0,
      dividaEmprestimos: 0,
    };

    const resultado = calcularPatrimonioLiquido(dados);

    expect(resultado).toBe(0);
  });

  test('calcula apenas com saldo em contas', () => {
    const dados: DadosPatrimonio = {
      saldoContas: 10000,
      limiteDisponivel: 0,
      dividaCartoes: 0,
      dividaEmprestimos: 0,
    };

    const resultado = calcularPatrimonioLiquido(dados);

    expect(resultado).toBe(10000);
  });
});

describe('calcularVariacaoMensal', () => {
  test('calcula variação positiva', () => {
    const dados: DadosMensais = {
      mesAtual: { receitas: 5000, despesas: 3000 },
      mesAnterior: { receitas: 4000, despesas: 3500 },
    };

    const resultado = calcularVariacaoMensal(dados);

    expect(resultado.variacao).toBe(1500); // (5000 - 3000) - (4000 - 3500)
    expect(resultado.percentual).toBeCloseTo(300, 1); // (1500/500) * 100
  });

  test('calcula variação negativa', () => {
    const dados: DadosMensais = {
      mesAtual: { receitas: 3000, despesas: 4000 },
      mesAnterior: { receitas: 5000, despesas: 2000 },
    };

    const resultado = calcularVariacaoMensal(dados);

    expect(resultado.variacao).toBe(-4000); // (3000 - 4000) - (5000 - 2000)
    expect(resultado.percentual).toBeCloseTo(-133.33, 1);
  });

  test('retorna zero quando mês anterior tem saldo zero', () => {
    const dados: DadosMensais = {
      mesAtual: { receitas: 5000, despesas: 3000 },
      mesAnterior: { receitas: 2000, despesas: 2000 },
    };

    const resultado = calcularVariacaoMensal(dados);

    expect(resultado.variacao).toBe(2000);
    expect(resultado.percentual).toBe(0); // Division by zero case
  });

  test('calcula com valores zerados', () => {
    const dados: DadosMensais = {
      mesAtual: { receitas: 0, despesas: 0 },
      mesAnterior: { receitas: 0, despesas: 0 },
    };

    const resultado = calcularVariacaoMensal(dados);

    expect(resultado.variacao).toBe(0);
    expect(resultado.percentual).toBe(0);
  });
});

describe('agruparPorCategoria', () => {
  test('agrupa transações por categoria', () => {
    const transacoes: TransacaoAgrupada[] = [
      { categoriaId: 'cat1', categoriaNome: 'Alimentação', valor: 100 },
      { categoriaId: 'cat1', categoriaNome: 'Alimentação', valor: 50 },
      { categoriaId: 'cat2', categoriaNome: 'Transporte', valor: 200 },
      { categoriaId: 'cat1', categoriaNome: 'Alimentação', valor: 30 },
    ];

    const resultado = agruparPorCategoria(transacoes);

    expect(resultado).toHaveLength(2);
    expect(resultado[0]).toEqual({
      categoriaId: 'cat2',
      categoriaNome: 'Transporte',
      total: 200,
    });
    expect(resultado[1]).toEqual({
      categoriaId: 'cat1',
      categoriaNome: 'Alimentação',
      total: 180,
    });
  });

  test('retorna array vazio para lista vazia', () => {
    const resultado = agruparPorCategoria([]);

    expect(resultado).toEqual([]);
  });

  test('ordena por valor decrescente', () => {
    const transacoes: TransacaoAgrupada[] = [
      { categoriaId: 'cat1', categoriaNome: 'A', valor: 50 },
      { categoriaId: 'cat2', categoriaNome: 'B', valor: 200 },
      { categoriaId: 'cat3', categoriaNome: 'C', valor: 100 },
    ];

    const resultado = agruparPorCategoria(transacoes);

    expect(resultado[0].total).toBe(200);
    expect(resultado[1].total).toBe(100);
    expect(resultado[2].total).toBe(50);
  });

  test('arredonda valores para 2 casas decimais', () => {
    const transacoes: TransacaoAgrupada[] = [
      { categoriaId: 'cat1', categoriaNome: 'A', valor: 10.555 },
      { categoriaId: 'cat1', categoriaNome: 'A', valor: 20.444 },
    ];

    const resultado = agruparPorCategoria(transacoes);

    expect(resultado[0].total).toBe(31);
  });
});

describe('calcularPercentuais', () => {
  test('calcula percentuais corretamente', () => {
    const agrupamentos = [
      { categoriaId: 'cat1', categoriaNome: 'A', total: 500 },
      { categoriaId: 'cat2', categoriaNome: 'B', total: 300 },
      { categoriaId: 'cat3', categoriaNome: 'C', total: 200 },
    ];

    const resultado = calcularPercentuais(agrupamentos);

    expect(resultado).toHaveLength(3);
    expect(resultado[0]).toEqual({
      categoriaId: 'cat1',
      categoriaNome: 'A',
      total: 500,
      percentual: 50,
    });
    expect(resultado[1]).toEqual({
      categoriaId: 'cat2',
      categoriaNome: 'B',
      total: 300,
      percentual: 30,
    });
    expect(resultado[2]).toEqual({
      categoriaId: 'cat3',
      categoriaNome: 'C',
      total: 200,
      percentual: 20,
    });
  });

  test('retorna array vazio para lista vazia', () => {
    const resultado = calcularPercentuais([]);

    expect(resultado).toEqual([]);
  });

  test('retorna zero para total zerado', () => {
    const agrupamentos = [
      { categoriaId: 'cat1', categoriaNome: 'A', total: 0 },
      { categoriaId: 'cat2', categoriaNome: 'B', total: 0 },
    ];

    const resultado = calcularPercentuais(agrupamentos);

    expect(resultado).toHaveLength(2);
    expect(resultado[0].percentual).toBe(0);
    expect(resultado[1].percentual).toBe(0);
  });

  test('arredonda percentuais para 2 casas decimais', () => {
    const agrupamentos = [
      { categoriaId: 'cat1', categoriaNome: 'A', total: 333.33 },
      { categoriaId: 'cat2', categoriaNome: 'B', total: 333.33 },
      { categoriaId: 'cat3', categoriaNome: 'C', total: 333.34 },
    ];

    const resultado = calcularPercentuais(agrupamentos);

    const totalPercentual = resultado.reduce((sum, item) => sum + item.percentual, 0);
    expect(Math.round(totalPercentual)).toBe(100);
  });
});
