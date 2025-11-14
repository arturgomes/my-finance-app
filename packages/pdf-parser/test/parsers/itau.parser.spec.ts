import { describe, expect, it } from 'vitest';
import { ItauParser } from '../../src/parsers/itau.parser.js';
import type { ExtractedText } from '../../src/types.js';

describe('ItauParser', () => {
  const parser = new ItauParser();

  describe('extractInstallmentTransactions', () => {
    it('should extract instalments with parentheses format', () => {
      const TEXT = `
        01/04 LOJA EXEMPLO (7/12) 150,00
        15/05 RESTAURANTE (2/6) 85,50
      `;

      const extractedText: ExtractedText = {
        pages: [TEXT],
        fullText: TEXT,
        pageCount: 1,
        extractionMetadata: {
          strategy: 'pdfjs-native',
          fontIssueProfile: 'none',
          confidence: 1,
          processingTimeMs: 100,
        },
      };

      const result = parser.parse(extractedText);

      // Parser will fail because it needs card/invoice info, but we can test the private method
      const matches = parser['extractInstallmentTransactions'](TEXT);

      expect(matches.length).toBe(2);
      expect(matches[0]).toMatchObject({
        day: '01',
        month: '04',
        description: 'LOJA EXEMPLO',
        installmentCurrent: '7',
        installmentTotal: '12',
        amount: '150,00',
      });
      expect(matches[1]).toMatchObject({
        day: '15',
        month: '05',
        description: 'RESTAURANTE',
        installmentCurrent: '2',
        installmentTotal: '6',
        amount: '85,50',
      });
    });

    it('should extract instalments with suffix format without parentheses', () => {
      const TEXT = `
        01/04 MORADA   DA   PA*CRT 7006/12 75,47
        19/05 AMAZON   PRIME   BR   04/12 13,90
        13/06 AMAZON   BR   03/05 265,80
        17/07 STOCKCAREQUIPADORA02/02 208,09
        22/07 JoelmaMicael-CT   02/02 110,00
        25/07 DROGARIA   REI-CT   GO02/02 63,93
      `;

      const matches = parser['extractInstallmentTransactions'](TEXT);

      expect(matches.length).toBeGreaterThanOrEqual(6);

      const morada = matches.find((m) => m.description.includes('MORADA'));
      expect(morada).toBeDefined();
      expect(morada?.installmentCurrent).toBe('06');
      expect(morada?.installmentTotal).toBe('12');

      const amazonPrime = matches.find((m) => m.description.includes('AMAZON   PRIME'));
      expect(amazonPrime).toBeDefined();
      expect(amazonPrime?.installmentCurrent).toBe('04');
      expect(amazonPrime?.installmentTotal).toBe('12');

      const amazonBr = matches.find((m) => m.description.includes('AMAZON   BR'));
      expect(amazonBr).toBeDefined();
      expect(amazonBr?.installmentCurrent).toBe('03');
      expect(amazonBr?.installmentTotal).toBe('05');

      const stockcar = matches.find((m) => m.description.includes('STOCKCAR'));
      expect(stockcar).toBeDefined();
      expect(stockcar?.installmentCurrent).toBe('02');
      expect(stockcar?.installmentTotal).toBe('02');
    });

    it('should not match invalid instalment patterns', () => {
      const TEXT = `
        01/04 SINGLE PAYMENT 150,00
        15/05 ANOTHER TRANSACTION 85,50
        20/06 DATE ONLY 13/12 100,00
      `;

      const matches = parser['extractInstallmentTransactions'](TEXT);

      // Should not match "13/12" in "DATE ONLY 13/12" as it's not a valid installment
      const dateOnly = matches.find((m) => m.description.includes('DATE ONLY'));
      expect(dateOnly).toBeUndefined();
    });

    it('should validate instalment numbers', () => {
      const TEXT = `
        01/04 INVALID 00/12 150,00
        15/05 INVALID 13/12 85,50
        20/06 VALID 12/12 100,00
      `;

      const matches = parser['extractInstallmentTransactions'](TEXT);

      // Should only match valid instalments (current > 0, current <= total)
      expect(matches.length).toBe(1);
      expect(matches[0].description).toContain('VALID');
    });
  });

  describe('extractSingleTransactions', () => {
    it('should not extract transactions with XX/YY suffix as single transactions', () => {
      const TEXT = `
        01/04 MORADA   DA   PA*CRT 7006/12 75,47
        15/05 SINGLE PAYMENT 85,50
      `;

      const matches = parser['extractSingleTransactions'](TEXT);

      // Should only match "SINGLE PAYMENT", not the one with 06/12 suffix
      const hasMorada = matches.some((m) => m.description.includes('MORADA'));
      expect(hasMorada).toBe(false);

      const hasSinglePayment = matches.some((m) => m.description.includes('SINGLE PAYMENT'));
      expect(hasSinglePayment).toBe(true);
    });
  });
});
