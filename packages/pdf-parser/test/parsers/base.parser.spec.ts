import { describe, expect, it } from 'vitest';
import { BaseParser } from '../../src/parsers/base.parser.js';
import type { ExtractedText } from '../../src/types.js';

class TestParser extends BaseParser {
  constructor() {
    super('nubank');
  }

  canParse(_text: ExtractedText): boolean {
    return true;
  }

  parse(_text: ExtractedText) {
    return {
      success: true,
      confidence: 100,
      errors: [],
    };
  }
}

describe('BaseParser', () => {
  const parser = new TestParser();

  describe('parseAmount', () => {
    it('should parse Brazilian currency format', () => {
      const AMOUNT_STR = 'R$ 1.523,50';
      const EXPECTED = 1523.5;

      const result = parser['parseAmount'](AMOUNT_STR);

      expect(result).toBe(EXPECTED);
    });

    it('should handle amount without R$ symbol', () => {
      const AMOUNT_STR = '1.523,50';
      const EXPECTED = 1523.5;

      const result = parser['parseAmount'](AMOUNT_STR);

      expect(result).toBe(EXPECTED);
    });

    it('should handle simple amounts', () => {
      const AMOUNT_STR = '25,50';
      const EXPECTED = 25.5;

      const result = parser['parseAmount'](AMOUNT_STR);

      expect(result).toBe(EXPECTED);
    });
  });

  describe('extractInstallmentInfo', () => {
    it('should extract installment information from prefix format', () => {
      const DESCRIPTION = '3/12 NOTEBOOK DELL';
      const EXPECTED_INSTALLMENT_NUMBER = 3;
      const EXPECTED_TOTAL_INSTALLMENTS = 12;
      const EXPECTED_CLEAN_DESCRIPTION = 'NOTEBOOK DELL';

      const result = parser['extractInstallmentInfo'](DESCRIPTION);

      expect(result.isInstallment).toBe(true);
      expect(result.installmentNumber).toBe(EXPECTED_INSTALLMENT_NUMBER);
      expect(result.totalInstallments).toBe(EXPECTED_TOTAL_INSTALLMENTS);
      expect(result.cleanDescription).toBe(EXPECTED_CLEAN_DESCRIPTION);
    });

    it('should extract installment information from suffix format with dash', () => {
      const DESCRIPTION = 'Raiadrogasilsa - Parcela 2/3';
      const EXPECTED_INSTALLMENT_NUMBER = 2;
      const EXPECTED_TOTAL_INSTALLMENTS = 3;
      const EXPECTED_CLEAN_DESCRIPTION = 'Raiadrogasilsa';

      const result = parser['extractInstallmentInfo'](DESCRIPTION);

      expect(result.isInstallment).toBe(true);
      expect(result.installmentNumber).toBe(EXPECTED_INSTALLMENT_NUMBER);
      expect(result.totalInstallments).toBe(EXPECTED_TOTAL_INSTALLMENTS);
      expect(result.cleanDescription).toBe(EXPECTED_CLEAN_DESCRIPTION);
    });

    it('should extract installment information from suffix format without dash', () => {
      const DESCRIPTION = 'Maria de Fatima Silva Parcela 2/3';
      const EXPECTED_INSTALLMENT_NUMBER = 2;
      const EXPECTED_TOTAL_INSTALLMENTS = 3;
      const EXPECTED_CLEAN_DESCRIPTION = 'Maria de Fatima Silva';

      const result = parser['extractInstallmentInfo'](DESCRIPTION);

      expect(result.isInstallment).toBe(true);
      expect(result.installmentNumber).toBe(EXPECTED_INSTALLMENT_NUMBER);
      expect(result.totalInstallments).toBe(EXPECTED_TOTAL_INSTALLMENTS);
      expect(result.cleanDescription).toBe(EXPECTED_CLEAN_DESCRIPTION);
    });

    it('should handle non-installment descriptions', () => {
      const DESCRIPTION = 'UBER TRIP';

      const result = parser['extractInstallmentInfo'](DESCRIPTION);

      expect(result.isInstallment).toBe(false);
      expect(result.installmentNumber).toBeUndefined();
      expect(result.totalInstallments).toBeUndefined();
      expect(result.cleanDescription).toBe(DESCRIPTION);
    });
  });

  describe('calculateConfidence', () => {
    it('should return 1.0 (100%) when all fields are valid', () => {
      const FIELDS = {
        field1: 'value1',
        field2: 'value2',
        field3: 123,
      };
      const EXPECTED = 1;

      const result = parser['calculateConfidence'](FIELDS);

      expect(result).toBe(EXPECTED);
    });

    it('should return 0 when no fields provided', () => {
      const FIELDS = {};
      const EXPECTED = 0;

      const result = parser['calculateConfidence'](FIELDS);

      expect(result).toBe(EXPECTED);
    });

    it('should calculate partial confidence (0.66 for 2/3 valid)', () => {
      const FIELDS = {
        field1: 'value1',
        field2: null,
        field3: 123,
      };
      const EXPECTED = 2 / 3;

      const result = parser['calculateConfidence'](FIELDS);

      expect(result).toBeCloseTo(EXPECTED, 2);
    });
  });
});
