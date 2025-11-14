import { describe, expect, it } from 'vitest';
import {
  calcularLimiteDisponivel,
  calcularPercentualLimite,
  getPeriodoFatura,
  verificarAlertaLimite,
} from './invoice.calculator';

describe('Invoice Calculator', () => {
  describe('getPeriodoFatura', () => {
    it('should calculate correct period when current day is after closing day', () => {
      const diaFechamento = 10;
      const referencia = new Date('2025-01-15');

      const periodo = getPeriodoFatura(diaFechamento, referencia);

      expect(periodo.inicio).toEqual(new Date('2025-01-10T00:00:00.000Z'));
      expect(periodo.fim).toEqual(new Date('2025-02-09T23:59:59.999Z'));
    });

    it('should calculate correct period when current day is before closing day', () => {
      const diaFechamento = 15;
      const referencia = new Date('2025-01-10');

      const periodo = getPeriodoFatura(diaFechamento, referencia);

      expect(periodo.inicio).toEqual(new Date('2024-12-15T00:00:00.000Z'));
      expect(periodo.fim).toEqual(new Date('2025-01-14T23:59:59.999Z'));
    });

    it('should calculate correct period when current day equals closing day', () => {
      const diaFechamento = 15;
      const referencia = new Date('2025-01-15');

      const periodo = getPeriodoFatura(diaFechamento, referencia);

      expect(periodo.inicio).toEqual(new Date('2025-01-15T00:00:00.000Z'));
      expect(periodo.fim).toEqual(new Date('2025-02-14T23:59:59.999Z'));
    });

    it('should handle end of month correctly', () => {
      const diaFechamento = 31;
      const referencia = new Date('2025-02-15');

      const periodo = getPeriodoFatura(diaFechamento, referencia);

      expect(periodo.inicio.getUTCMonth()).toBe(0);
      expect(periodo.fim.getUTCMonth()).toBe(1);
    });
  });

  describe('calcularPercentualLimite', () => {
    it('should return 0 when fatura is 0', () => {
      const percentual = calcularPercentualLimite(0, 1000);
      expect(percentual).toBe(0);
    });

    it('should return correct percentage', () => {
      const percentual = calcularPercentualLimite(500, 1000);
      expect(percentual).toBe(50);
    });

    it('should return 100 when fatura equals limite', () => {
      const percentual = calcularPercentualLimite(1000, 1000);
      expect(percentual).toBe(100);
    });

    it('should return >100 when fatura exceeds limite', () => {
      const percentual = calcularPercentualLimite(1500, 1000);
      expect(percentual).toBe(150);
    });

    it('should return 0 when limite is 0', () => {
      const percentual = calcularPercentualLimite(500, 0);
      expect(percentual).toBe(0);
    });

    it('should handle decimal values correctly', () => {
      const percentual = calcularPercentualLimite(333.33, 1000);
      expect(percentual).toBeCloseTo(33.33, 2);
    });
  });

  describe('calcularLimiteDisponivel', () => {
    it('should return full limit when fatura is 0', () => {
      const disponivel = calcularLimiteDisponivel(0, 1000);
      expect(disponivel).toBe(1000);
    });

    it('should return correct available limit', () => {
      const disponivel = calcularLimiteDisponivel(300, 1000);
      expect(disponivel).toBe(700);
    });

    it('should return 0 when fatura equals limite', () => {
      const disponivel = calcularLimiteDisponivel(1000, 1000);
      expect(disponivel).toBe(0);
    });

    it('should return negative when fatura exceeds limite', () => {
      const disponivel = calcularLimiteDisponivel(1200, 1000);
      expect(disponivel).toBe(-200);
    });

    it('should return 0 when limite is 0', () => {
      const disponivel = calcularLimiteDisponivel(500, 0);
      expect(disponivel).toBe(0);
    });

    it('should handle decimal values correctly', () => {
      const disponivel = calcularLimiteDisponivel(333.33, 1000);
      expect(disponivel).toBeCloseTo(666.67, 2);
    });
  });

  describe('verificarAlertaLimite', () => {
    it('should return false when percentual < 80', () => {
      const alerta = verificarAlertaLimite(700, 1000);
      expect(alerta).toBe(false);
    });

    it('should return false when percentual = 79.99', () => {
      const alerta = verificarAlertaLimite(799.9, 1000);
      expect(alerta).toBe(false);
    });

    it('should return true when percentual = 80', () => {
      const alerta = verificarAlertaLimite(800, 1000);
      expect(alerta).toBe(true);
    });

    it('should return true when percentual > 80', () => {
      const alerta = verificarAlertaLimite(900, 1000);
      expect(alerta).toBe(true);
    });

    it('should return true when fatura exceeds limite', () => {
      const alerta = verificarAlertaLimite(1200, 1000);
      expect(alerta).toBe(true);
    });

    it('should return false when limite is 0', () => {
      const alerta = verificarAlertaLimite(500, 0);
      expect(alerta).toBe(false);
    });
  });
});
