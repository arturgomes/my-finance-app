import { describe, expect, it } from 'vitest';
import {
  calcularPercentualConsumo,
  calcularProgressoMeta,
  determinarCorAlerta,
  projetarDataConclusaoMeta,
} from './planning.calculator';

describe('calcularPercentualConsumo', () => {
  it('should return 0 when both consumo and limite are 0', () => {
    const result = calcularPercentualConsumo(0, 0);
    expect(result).toBe(0);
  });

  it('should return 100 when consumo > 0 and limite is 0', () => {
    const result = calcularPercentualConsumo(500, 0);
    expect(result).toBe(100);
  });

  it('should calculate 60% consumption correctly', () => {
    const result = calcularPercentualConsumo(600, 1000);
    expect(result).toBe(60);
  });

  it('should calculate 80% consumption correctly', () => {
    const result = calcularPercentualConsumo(800, 1000);
    expect(result).toBe(80);
  });

  it('should calculate 100% consumption correctly', () => {
    const result = calcularPercentualConsumo(1000, 1000);
    expect(result).toBe(100);
  });

  it('should calculate >100% consumption correctly', () => {
    const result = calcularPercentualConsumo(1200, 1000);
    expect(result).toBe(120);
  });
});

describe('determinarCorAlerta', () => {
  it('should return verde for 0-59% consumption', () => {
    expect(determinarCorAlerta(0)).toBe('verde');
    expect(determinarCorAlerta(30)).toBe('verde');
    expect(determinarCorAlerta(59)).toBe('verde');
  });

  it('should return amarelo for 60-79% consumption', () => {
    expect(determinarCorAlerta(60)).toBe('amarelo');
    expect(determinarCorAlerta(70)).toBe('amarelo');
    expect(determinarCorAlerta(79)).toBe('amarelo');
  });

  it('should return vermelho for 80-100% consumption', () => {
    expect(determinarCorAlerta(80)).toBe('vermelho');
    expect(determinarCorAlerta(90)).toBe('vermelho');
    expect(determinarCorAlerta(100)).toBe('vermelho');
  });

  it('should return vermelho_escuro for >100% consumption', () => {
    expect(determinarCorAlerta(101)).toBe('vermelho_escuro');
    expect(determinarCorAlerta(150)).toBe('vermelho_escuro');
    expect(determinarCorAlerta(200)).toBe('vermelho_escuro');
  });
});

describe('calcularProgressoMeta', () => {
  it('should return 100 when valorAlvo is 0', () => {
    const result = calcularProgressoMeta(0, 0);
    expect(result).toBe(100);
  });

  it('should calculate 20% progress correctly', () => {
    const result = calcularProgressoMeta(2000, 10000);
    expect(result).toBe(20);
  });

  it('should calculate 50% progress correctly', () => {
    const result = calcularProgressoMeta(5000, 10000);
    expect(result).toBe(50);
  });

  it('should calculate 100% progress correctly', () => {
    const result = calcularProgressoMeta(10000, 10000);
    expect(result).toBe(100);
  });

  it('should cap progress at 100% even when valorAtual > valorAlvo', () => {
    const result = calcularProgressoMeta(12000, 10000);
    expect(result).toBe(100);
  });
});

describe('projetarDataConclusaoMeta', () => {
  const dataReferencia = new Date('2025-01-15');

  it('should return null when mediaDepositos is 0', () => {
    const result = projetarDataConclusaoMeta(2000, 10000, 0, dataReferencia);
    expect(result).toBeNull();
  });

  it('should return null when mediaDepositos is negative', () => {
    const result = projetarDataConclusaoMeta(2000, 10000, -500, dataReferencia);
    expect(result).toBeNull();
  });

  it('should return dataReferencia when valorAtual >= valorAlvo', () => {
    const result = projetarDataConclusaoMeta(10000, 10000, 500, dataReferencia);
    expect(result).toEqual(dataReferencia);
  });

  it('should project 16 months ahead for R$ 8000 remaining at R$ 500/month', () => {
    const result = projetarDataConclusaoMeta(2000, 10000, 500, dataReferencia);

    const expectedDate = new Date('2025-01-15');
    expectedDate.setMonth(expectedDate.getMonth() + 16);

    expect(result).toEqual(expectedDate);
  });

  it('should project 4 months ahead for R$ 2000 remaining at R$ 500/month', () => {
    const result = projetarDataConclusaoMeta(8000, 10000, 500, dataReferencia);

    const expectedDate = new Date('2025-01-15');
    expectedDate.setMonth(expectedDate.getMonth() + 4);

    expect(result).toEqual(expectedDate);
  });

  it('should round up months when valor remaining does not divide evenly', () => {
    const result = projetarDataConclusaoMeta(8000, 10000, 750, dataReferencia);

    const expectedDate = new Date('2025-01-15');
    expectedDate.setMonth(expectedDate.getMonth() + 3);

    expect(result).toEqual(expectedDate);
  });
});
