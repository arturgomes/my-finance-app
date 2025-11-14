// @ts-nocheck - Testing validation with partial DTOs

import { describe, expect, test } from 'vitest';
import type {
  CreateInvestimentoDTO,
  RegistrarAporteDTO,
  RegistrarRendimentoDTO,
  RegistrarResgateDTO,
  UpdateInvestimentoDTO,
} from './investimentos.service';
import {
  validarCreateInvestimento,
  validarData,
  validarDataAplicacaoVencimento,
  validarDataFutura,
  validarRegistrarAporte,
  validarRegistrarRendimento,
  validarRegistrarResgate,
  validarResgateValores,
  validarTaxaRendimento,
  validarUpdateInvestimento,
  validarValorPositivo,
} from './investment.validation';

describe('validarValorPositivo', () => {
  test('retorna true para valores positivos', () => {
    expect(validarValorPositivo(100)).toBe(true);
    expect(validarValorPositivo(0.01)).toBe(true);
    expect(validarValorPositivo(1000000)).toBe(true);
  });

  test('retorna false para valores zero ou negativos', () => {
    expect(validarValorPositivo(0)).toBe(false);
    expect(validarValorPositivo(-1)).toBe(false);
    expect(validarValorPositivo(-100)).toBe(false);
  });
});

describe('validarData', () => {
  test('retorna true para datas ISO válidas', () => {
    expect(validarData('2024-01-01')).toBe(true);
    expect(validarData('2024-12-31T23:59:59.999Z')).toBe(true);
    expect(validarData('2025-06-15T10:30:00.000Z')).toBe(true);
  });

  test('retorna false para datas inválidas', () => {
    expect(validarData('invalid-date')).toBe(false);
    expect(validarData('2024-13-01')).toBe(false);
    expect(validarData('2024-02-30')).toBe(false);
    expect(validarData('')).toBe(false);
  });
});

describe('validarDataFutura', () => {
  test('retorna true para datas futuras', () => {
    const futuro = new Date();
    futuro.setFullYear(futuro.getFullYear() + 1);
    expect(validarDataFutura(futuro.toISOString())).toBe(true);
  });

  test('retorna false para datas passadas', () => {
    const passado = new Date('2020-01-01');
    expect(validarDataFutura(passado.toISOString())).toBe(false);
  });

  test('retorna false para data de hoje', () => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    expect(validarDataFutura(hoje.toISOString())).toBe(false);
  });
});

describe('validarDataAplicacaoVencimento', () => {
  test('retorna true quando vencimento > aplicacao', () => {
    const aplicacao = '2024-01-01';
    const vencimento = '2025-01-01';
    expect(validarDataAplicacaoVencimento(aplicacao, vencimento)).toBe(true);
  });

  test('retorna false quando vencimento <= aplicacao', () => {
    const aplicacao = '2024-01-01';
    const vencimentoIgual = '2024-01-01';
    const vencimentoAntes = '2023-12-31';
    expect(validarDataAplicacaoVencimento(aplicacao, vencimentoIgual)).toBe(false);
    expect(validarDataAplicacaoVencimento(aplicacao, vencimentoAntes)).toBe(false);
  });
});

describe('validarTaxaRendimento', () => {
  test('retorna true para taxas entre 0 e 1000%', () => {
    expect(validarTaxaRendimento(0)).toBe(true);
    expect(validarTaxaRendimento(12.5)).toBe(true);
    expect(validarTaxaRendimento(100)).toBe(true);
    expect(validarTaxaRendimento(1000)).toBe(true);
  });

  test('retorna false para taxas negativas ou > 1000%', () => {
    expect(validarTaxaRendimento(-1)).toBe(false);
    expect(validarTaxaRendimento(1001)).toBe(false);
  });
});

describe('validarResgateValores', () => {
  test('retorna true quando valorBruto <= valorAtual', () => {
    expect(validarResgateValores(5000, 10000)).toBe(true);
    expect(validarResgateValores(10000, 10000)).toBe(true);
  });

  test('retorna false quando valorBruto > valorAtual', () => {
    expect(validarResgateValores(15000, 10000)).toBe(false);
  });
});

describe('validarCreateInvestimento', () => {
  const validDTO: CreateInvestimentoDTO = {
    descricao: 'CDB Banco XYZ',
    tipoInvestimento: 'cdb',
    perfilRisco: 'conservador',
    valorAplicado: 5000,
    valorAtual: 5000,
    dataAplicacao: new Date('2024-01-01'),
    liquidez: 'vencimento',
    taxaRendimento: 12.5,
  };

  test('retorna objeto vazio para DTO válido', () => {
    const errors = validarCreateInvestimento(validDTO);
    expect(errors).toEqual({});
  });

  test('valida descricao obrigatória', () => {
    const dto = { ...validDTO, descricao: '' };
    const errors = validarCreateInvestimento(dto);
    expect(errors.descricao).toBeDefined();
  });

  test('valida valorAplicado positivo', () => {
    const dto = { ...validDTO, valorAplicado: 0 };
    const errors = validarCreateInvestimento(dto);
    expect(errors.valorAplicado).toBeDefined();
  });

  test('valida valorAtual positivo', () => {
    const dto = { ...validDTO, valorAtual: -100 };
    const errors = validarCreateInvestimento(dto);
    expect(errors.valorAtual).toBeDefined();
  });

  test('valida dataAplicacao válida', () => {
    const dto = { ...validDTO, dataAplicacao: 'invalid' };
    const errors = validarCreateInvestimento(dto);
    expect(errors.dataAplicacao).toBeDefined();
  });

  test('valida dataVencimento quando presente', () => {
    const dtoVencimentoInvalido = {
      ...validDTO,
      dataVencimento: '2023-01-01', // antes da aplicação
    };
    const errors = validarCreateInvestimento(dtoVencimentoInvalido);
    expect(errors.dataVencimento).toBeDefined();
  });

  test('valida taxaRendimento quando presente', () => {
    const dto = { ...validDTO, taxaRendimento: -5 };
    const errors = validarCreateInvestimento(dto);
    expect(errors.taxaRendimento).toBeDefined();
  });
});

describe('validarUpdateInvestimento', () => {
  test('retorna objeto vazio para DTO válido', () => {
    const dto: UpdateInvestimentoDTO = {
      valorAtual: 6000,
      taxaRendimento: 13,
    };
    const errors = validarUpdateInvestimento(dto);
    expect(errors).toEqual({});
  });

  test('valida valorAtual quando presente', () => {
    const dto: UpdateInvestimentoDTO = { valorAtual: -100 };
    const errors = validarUpdateInvestimento(dto);
    expect(errors.valorAtual).toBeDefined();
  });

  test('valida taxaRendimento quando presente', () => {
    const dto: UpdateInvestimentoDTO = { taxaRendimento: 1500 };
    const errors = validarUpdateInvestimento(dto);
    expect(errors.taxaRendimento).toBeDefined();
  });

  test('valida descricao não-vazia quando presente', () => {
    const dto: UpdateInvestimentoDTO = { descricao: '' };
    const errors = validarUpdateInvestimento(dto);
    expect(errors.descricao).toBeDefined();
  });
});

describe('validarRegistrarAporte', () => {
  test('retorna objeto vazio para DTO válido', () => {
    const dto = {
      valor: 1000,
      data: new Date('2024-06-01'),
    } as RegistrarAporteDTO;
    const errors = validarRegistrarAporte(dto);
    expect(errors).toEqual({});
  });

  test('valida valor positivo', () => {
    const dto = { valor: 0 } as RegistrarAporteDTO;
    const errors = validarRegistrarAporte(dto);
    expect(errors.valor).toBeDefined();
  });

  test('valida data quando presente', () => {
    const dto = {
      valor: 1000,
      data: new Date('invalid-date'),
    } as RegistrarAporteDTO;
    const errors = validarRegistrarAporte(dto);
    expect(errors.data).toBeDefined();
  });
});

describe('validarRegistrarResgate', () => {
  const investimentoMock = {
    valorAtual: 10000,
    dataAplicacao: new Date('2024-01-01'),
  };

  test('retorna objeto vazio para resgate válido', () => {
    const dto: RegistrarResgateDTO = {
      data: new Date('2024-06-01'),
      valorBruto: 5000,
      tipo: 'parcial',
    };
    const errors = validarRegistrarResgate(dto, investimentoMock);
    expect(errors).toEqual({});
  });

  test('valida valorBruto positivo', () => {
    const dto: RegistrarResgateDTO = {
      data: new Date('2024-06-01'),
      valorBruto: -100,
      tipo: 'parcial',
    };
    const errors = validarRegistrarResgate(dto, investimentoMock);
    expect(errors.valorBruto).toBeDefined();
  });

  test('valida valorBruto <= valorAtual', () => {
    const dto: RegistrarResgateDTO = {
      data: new Date('2024-06-01'),
      valorBruto: 15000, // maior que valorAtual
      tipo: 'parcial',
    };
    const errors = validarRegistrarResgate(dto, investimentoMock);
    expect(errors.valorBruto).toBeDefined();
  });

  test('valida data após dataAplicacao', () => {
    const dto: RegistrarResgateDTO = {
      data: '2023-12-01', // antes da aplicação
      valorBruto: 5000,
      tipo: 'parcial',
    };
    const errors = validarRegistrarResgate(dto, investimentoMock);
    expect(errors.data).toBeDefined();
  });

  test('valida data não-futura', () => {
    const futuro = new Date();
    futuro.setFullYear(futuro.getFullYear() + 1);
    const dto: RegistrarResgateDTO = {
      data: futuro.toISOString(),
      valorBruto: 5000,
      tipo: 'parcial',
    };
    const errors = validarRegistrarResgate(dto, investimentoMock);
    expect(errors.data).toBeDefined();
  });
});

describe('validarRegistrarRendimento', () => {
  test('retorna objeto vazio para rendimento válido', () => {
    const dto: RegistrarRendimentoDTO = {
      data: new Date('2024-06-01'),
      valor: 100,
      tipo: 'juros',
    };
    const errors = validarRegistrarRendimento(dto);
    expect(errors).toEqual({});
  });

  test('permite valores negativos para perdas', () => {
    const dto: RegistrarRendimentoDTO = {
      data: new Date('2024-06-01'),
      valor: -50,
      tipo: 'valorizacao',
    };
    const errors = validarRegistrarRendimento(dto);
    expect(errors.valor).toBeUndefined(); // Negative values are allowed for losses
  });

  test('rejeita valor zero', () => {
    const dto: RegistrarRendimentoDTO = {
      data: new Date('2024-06-01'),
      valor: 0,
      tipo: 'juros',
    };
    const errors = validarRegistrarRendimento(dto);
    expect(errors.valor).toBeDefined();
  });

  test('valida data válida', () => {
    const dto: RegistrarRendimentoDTO = {
      data: 'invalid',
      valor: 100,
      tipo: 'juros',
    };
    const errors = validarRegistrarRendimento(dto);
    expect(errors.data).toBeDefined();
  });

  test('valida data não-futura', () => {
    const futuro = new Date();
    futuro.setFullYear(futuro.getFullYear() + 1);
    const dto: RegistrarRendimentoDTO = {
      data: futuro.toISOString(),
      valor: 100,
      tipo: 'juros',
    };
    const errors = validarRegistrarRendimento(dto);
    expect(errors.data).toBeDefined();
  });
});
