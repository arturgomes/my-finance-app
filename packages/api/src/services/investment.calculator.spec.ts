import type { TipoInvestimento } from '@my-billings/shared';
import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  calcularAliquotaIR,
  calcularGanhoPerda,
  calcularIR,
  calcularRentabilidade,
  calcularRentabilidadeAnualizada,
  calcularValorLiquido,
  projetarValorFuturo,
} from './investment.calculator';

describe('calcularRentabilidade', () => {
  test('retorna 0% quando valorAtual === valorAplicado', () => {
    const valorAplicado = 5000;
    const valorAtual = 5000;
    expect(calcularRentabilidade(valorAplicado, valorAtual)).toBe(0);
  });

  test('retorna 10% quando valorAtual é 10% maior que valorAplicado', () => {
    const valorAplicado = 5000;
    const valorAtual = 5500;
    expect(calcularRentabilidade(valorAplicado, valorAtual)).toBe(10);
  });

  test('retorna -20% quando valorAtual é 20% menor que valorAplicado (perda)', () => {
    const valorAplicado = 5000;
    const valorAtual = 4000;
    expect(calcularRentabilidade(valorAplicado, valorAtual)).toBe(-20);
  });

  test('retorna 100% quando valorAtual é o dobro de valorAplicado', () => {
    const valorAplicado = 5000;
    const valorAtual = 10000;
    expect(calcularRentabilidade(valorAplicado, valorAtual)).toBe(100);
  });

  test('retorna -100% quando valorAtual é 0 (perda total)', () => {
    const valorAplicado = 5000;
    const valorAtual = 0;
    expect(calcularRentabilidade(valorAplicado, valorAtual)).toBe(-100);
  });

  test('property: rentabilidade sempre >= -100%', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(1000000), noNaN: true }),
        fc.float({ min: Math.fround(0), max: Math.fround(1000000), noNaN: true }),
        (aplicado, atual) => {
          const rent = calcularRentabilidade(aplicado, atual);
          return rent >= -100;
        }
      )
    );
  });
});

describe('calcularGanhoPerda', () => {
  test('retorna 0 quando valorAtual === valorAplicado', () => {
    const valorAplicado = 5000;
    const valorAtual = 5000;
    expect(calcularGanhoPerda(valorAplicado, valorAtual)).toBe(0);
  });

  test('retorna 500 quando valorAtual é R$ 500 maior (ganho)', () => {
    const valorAplicado = 5000;
    const valorAtual = 5500;
    expect(calcularGanhoPerda(valorAplicado, valorAtual)).toBe(500);
  });

  test('retorna -1000 quando valorAtual é R$ 1000 menor (perda)', () => {
    const valorAplicado = 5000;
    const valorAtual = 4000;
    expect(calcularGanhoPerda(valorAplicado, valorAtual)).toBe(-1000);
  });

  test('property: ganhoPerda === valorAtual - valorAplicado', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(1000000), noNaN: true }),
        fc.float({ min: Math.fround(0), max: Math.fround(1000000), noNaN: true }),
        (aplicado, atual) => {
          const ganho = calcularGanhoPerda(aplicado, atual);
          return Math.abs(ganho - (atual - aplicado)) < 0.01;
        }
      )
    );
  });
});

describe('calcularAliquotaIR', () => {
  const dataAplicacao = new Date('2024-01-01');

  test('retorna 22.5% para 180 dias', () => {
    const dataResgate = new Date('2024-06-29'); // 180 dias
    const tipo: TipoInvestimento = 'cdb';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(22.5);
  });

  test('retorna 20% para 181 dias', () => {
    const dataResgate = new Date('2024-06-30'); // 181 dias
    const tipo: TipoInvestimento = 'cdb';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(20);
  });

  test('retorna 20% para 360 dias', () => {
    const dataResgate = new Date('2024-12-26'); // ~360 dias
    const tipo: TipoInvestimento = 'cdb';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(20);
  });

  test('retorna 17.5% para 361 dias', () => {
    const dataResgate = new Date('2024-12-27'); // 361 dias
    const tipo: TipoInvestimento = 'cdb';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(17.5);
  });

  test('retorna 17.5% para 720 dias', () => {
    const dataResgate = new Date('2025-12-21'); // 720 dias exatos
    const tipo: TipoInvestimento = 'cdb';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(17.5);
  });

  test('retorna 15% para 721 dias', () => {
    const dataResgate = new Date('2025-12-23'); // 721 dias
    const tipo: TipoInvestimento = 'cdb';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(15);
  });

  test('retorna 0% para LCI (isento)', () => {
    const dataResgate = new Date('2024-06-29');
    const tipo: TipoInvestimento = 'lci';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(0);
  });

  test('retorna 0% para LCA (isento)', () => {
    const dataResgate = new Date('2024-06-29');
    const tipo: TipoInvestimento = 'lca';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(0);
  });

  test('retorna 0% para Poupança (isento)', () => {
    const dataResgate = new Date('2024-06-29');
    const tipo: TipoInvestimento = 'poupanca';
    expect(calcularAliquotaIR(dataAplicacao, dataResgate, tipo)).toBe(0);
  });

  test('property: alíquota sempre entre 0 e 22.5%', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2020-01-01'), max: new Date('2025-01-01') }),
        fc.nat({ max: 3650 }), // dias
        fc.constantFrom<TipoInvestimento>(
          'cdb',
          'tesouro_direto',
          'fundos_investimento',
          'lci',
          'lca',
          'poupanca'
        ),
        (aplicacao, dias, tipo) => {
          const resgate = new Date(aplicacao.getTime() + dias * 24 * 60 * 60 * 1000);
          const aliquota = calcularAliquotaIR(aplicacao, resgate, tipo);
          return aliquota >= 0 && aliquota <= 22.5;
        }
      )
    );
  });
});

describe('calcularIR', () => {
  test('retorna 0 quando rendimento é 0', () => {
    const rendimento = 0;
    const aliquota = 22.5;
    expect(calcularIR(rendimento, aliquota)).toBe(0);
  });

  test('retorna 112.50 para rendimento de R$ 500 com alíquota de 22.5%', () => {
    const rendimento = 500;
    const aliquota = 22.5;
    expect(calcularIR(rendimento, aliquota)).toBe(112.5);
  });

  test('retorna 100 para rendimento de R$ 500 com alíquota de 20%', () => {
    const rendimento = 500;
    const aliquota = 20;
    expect(calcularIR(rendimento, aliquota)).toBe(100);
  });

  test('retorna 87.50 para rendimento de R$ 500 com alíquota de 17.5%', () => {
    const rendimento = 500;
    const aliquota = 17.5;
    expect(calcularIR(rendimento, aliquota)).toBe(87.5);
  });

  test('retorna 75 para rendimento de R$ 500 com alíquota de 15%', () => {
    const rendimento = 500;
    const aliquota = 15;
    expect(calcularIR(rendimento, aliquota)).toBe(75);
  });

  test('retorna 0 para alíquota 0% (LCI/LCA)', () => {
    const rendimento = 500;
    const aliquota = 0;
    expect(calcularIR(rendimento, aliquota)).toBe(0);
  });

  test('property: IR sempre <= rendimento', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 22.5, noNaN: true }),
        (rendimento, aliquota) => {
          const ir = calcularIR(rendimento, aliquota);
          return ir <= rendimento;
        }
      )
    );
  });
});

describe('calcularValorLiquido', () => {
  test('retorna valor bruto quando não há rendimento', () => {
    const valorBruto = 5000;
    const valorAplicado = 5000;
    const aliquota = 22.5;
    expect(calcularValorLiquido(valorBruto, valorAplicado, aliquota)).toBe(5000);
  });

  test('retorna 5387.50 para bruto R$ 5500, aplicado R$ 5000, IR 22.5%', () => {
    const valorBruto = 5500;
    const valorAplicado = 5000;
    const aliquota = 22.5;
    // Rendimento: 500
    // IR: 500 * 0.225 = 112.50
    // Líquido: 5500 - 112.50 = 5387.50
    expect(calcularValorLiquido(valorBruto, valorAplicado, aliquota)).toBe(5387.5);
  });

  test('retorna 5400 para bruto R$ 5500, aplicado R$ 5000, IR 20%', () => {
    const valorBruto = 5500;
    const valorAplicado = 5000;
    const aliquota = 20;
    // Rendimento: 500
    // IR: 500 * 0.20 = 100
    // Líquido: 5500 - 100 = 5400
    expect(calcularValorLiquido(valorBruto, valorAplicado, aliquota)).toBe(5400);
  });

  test('retorna valor bruto quando alíquota é 0% (LCI/LCA)', () => {
    const valorBruto = 5500;
    const valorAplicado = 5000;
    const aliquota = 0;
    expect(calcularValorLiquido(valorBruto, valorAplicado, aliquota)).toBe(5500);
  });

  test('retorna valor bruto quando valorBruto < valorAplicado (resgate parcial sem rendimento)', () => {
    const valorBruto = 3000;
    const valorAplicado = 5000;
    const aliquota = 22.5;
    expect(calcularValorLiquido(valorBruto, valorAplicado, aliquota)).toBe(3000);
  });

  test('property: valor líquido sempre <= valor bruto', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 22.5, noNaN: true }),
        (bruto, aplicado, aliquota) => {
          const liquido = calcularValorLiquido(bruto, aplicado, aliquota);
          return liquido <= bruto;
        }
      )
    );
  });
});

describe('calcularRentabilidadeAnualizada', () => {
  test('retorna 0% quando valorFinal === valorInicial', () => {
    const valorInicial = 5000;
    const valorFinal = 5000;
    const dias = 365;
    expect(calcularRentabilidadeAnualizada(valorInicial, valorFinal, dias)).toBe(0);
  });

  test('retorna ~12% para R$ 5000 → R$ 5600 em 365 dias', () => {
    const valorInicial = 5000;
    const valorFinal = 5600;
    const dias = 365;
    // (5600/5000)^(365/365) - 1 = 0.12 = 12%
    expect(calcularRentabilidadeAnualizada(valorInicial, valorFinal, dias)).toBeCloseTo(12, 1);
  });

  test('retorna ~12% para R$ 5000 → R$ 5300 em 180 dias', () => {
    const valorInicial = 5000;
    const valorFinal = 5300;
    const dias = 180;
    // (5300/5000)^(365/180) - 1 ≈ 12.36%
    const result = calcularRentabilidadeAnualizada(valorInicial, valorFinal, dias);
    expect(result).toBeGreaterThan(11);
    expect(result).toBeLessThan(13);
  });

  test('retorna valor negativo para perda de capital', () => {
    const valorInicial = 5000;
    const valorFinal = 4500;
    const dias = 365;
    const result = calcularRentabilidadeAnualizada(valorInicial, valorFinal, dias);
    expect(result).toBeLessThan(0);
  });

  test('property: rentabilidade anualizada consistente com rentabilidade simples para 365 dias', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(1000000), noNaN: true }),
        fc.float({ min: Math.fround(0.01), max: Math.fround(1000000), noNaN: true }),
        (inicial, final) => {
          const dias = 365;
          const rentSimples = calcularRentabilidade(inicial, final);
          const rentAnual = calcularRentabilidadeAnualizada(inicial, final, dias);
          // Para 365 dias, devem ser aproximadamente iguais
          return Math.abs(rentSimples - rentAnual) < 1;
        }
      )
    );
  });
});

describe('projetarValorFuturo', () => {
  test('retorna valorAtual quando taxaAnual é 0%', () => {
    const valorAtual = 5000;
    const taxaAnual = 0;
    const meses = 12;
    expect(projetarValorFuturo(valorAtual, taxaAnual, meses)).toBe(5000);
  });

  test('retorna ~5600 para R$ 5000 com 12% ao ano em 12 meses', () => {
    const valorAtual = 5000;
    const taxaAnual = 12;
    const meses = 12;
    // 5000 * (1 + 0.12)^1 = 5600
    expect(projetarValorFuturo(valorAtual, taxaAnual, meses)).toBeCloseTo(5600, 0);
  });

  test('retorna ~5300 para R$ 5000 com 12% ao ano em 6 meses', () => {
    const valorAtual = 5000;
    const taxaAnual = 12;
    const meses = 6;
    // 5000 * (1 + 0.12)^(6/12) = 5000 * 1.0583 ≈ 5291
    const result = projetarValorFuturo(valorAtual, taxaAnual, meses);
    expect(result).toBeGreaterThan(5250);
    expect(result).toBeLessThan(5350);
  });

  test('retorna ~10000 para R$ 5000 com 100% ao ano em 12 meses', () => {
    const valorAtual = 5000;
    const taxaAnual = 100;
    const meses = 12;
    // 5000 * (1 + 1)^1 = 10000
    expect(projetarValorFuturo(valorAtual, taxaAnual, meses)).toBeCloseTo(10000, 0);
  });

  test('property: projeção sempre >= valorAtual quando taxa >= 0', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(1000000), noNaN: true }),
        fc.float({ min: Math.fround(0), max: Math.fround(1000), noNaN: true }),
        fc.nat({ max: 360 }),
        (valor, taxa, meses) => {
          const projecao = projetarValorFuturo(valor, taxa, meses);
          return projecao >= valor || Math.abs(projecao - valor) < 0.01;
        }
      )
    );
  });
});
