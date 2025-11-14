import { describe, expect, it } from 'vitest';
import { TextNormalizer } from './text.normalizer.js';

describe('TextNormalizer', () => {
  const normalizer = new TextNormalizer();

  describe('normalize', () => {
    describe('mercadopago-custom-font profile', () => {
      it('should fix currency symbol', () => {
        const text = 'Total: $M 1.234,56';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('Total: R$ 1.234,56');
        expect(result.appliedRules).toContain('mp-currency-fix');
        expect(result.changesCount).toBeGreaterThan(0);
      });

      it('should fix Mercado word', () => {
        const text = 'êercado Pago';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('Mercado Pago');
        expect(result.appliedRules).toContain('mp-mercado-word');
      });

      it('should fix uppercase M character', () => {
        const text = 'êibre êax';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('Mibre Max');
        expect(result.appliedRules).toContain('mp-m-uppercase');
      });

      it('should fix lowercase m character', () => {
        const text = 'êercado êinimo';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toContain('mercado');
        expect(result.normalizedText).toContain('minimo');
        expect(result.appliedRules).toContain('mp-lowercase-m');
      });

      it('should remove í between numbers', () => {
        const text = 'Data: 15í10í2024';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('Data: 15/10/2024');
        expect(result.appliedRules).toContain('mp-number-corruption-1');
        expect(result.appliedRules).toContain('mp-date-separator');
      });

      it('should remove % between numbers', () => {
        const text = 'ID: 123%456';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('ID: 123456');
        expect(result.appliedRules).toContain('mp-number-corruption-2');
      });

      it('should fix spaced Mercado word', () => {
        const text = 'ê e r c a d o Livre';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('Mercado Livre');
        expect(result.appliedRules).toContain('mp-spacing-mercado');
      });

      it('should fix Pago word', () => {
        const text = '³ago';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toBe('Pago');
        expect(result.appliedRules).toContain('mp-pago-word');
      });

      it('should fix Compra word', () => {
        const text = 'Cíompra aprovada';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toContain('Compra');
        expect(result.appliedRules).toContain('mp-compra-word');
      });

      it('should fix Aprovada word', () => {
        const text = 'Apríovada';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toContain('Aprovada');
        expect(result.appliedRules).toContain('mp-aprovada-word');
      });

      it('should apply multiple rules in sequence', () => {
        const text = 'êercado ³ago - $M 1.500,00 - 15í10í2024';
        const result = normalizer.normalize(text, 'mercadopago-custom-font');

        expect(result.normalizedText).toContain('Mercado');
        expect(result.normalizedText).toContain('Pago');
        expect(result.normalizedText).toContain('R$');
        expect(result.normalizedText).toContain('15/10/2024');
        expect(result.appliedRules.length).toBeGreaterThan(2);
      });
    });

    describe('generic-latin-fix profile', () => {
      it('should normalize multiple spaces', () => {
        const text = 'Text  with   multiple    spaces';
        const result = normalizer.normalize(text, 'generic-latin-fix');

        expect(result.normalizedText).toBe('Text with multiple spaces');
        expect(result.appliedRules).toContain('generic-normalize-spaces');
      });

      it('should trim leading and trailing spaces', () => {
        const text = '  Text with spaces  ';
        const result = normalizer.normalize(text, 'generic-latin-fix');

        expect(result.normalizedText).toBe('Text with spaces');
        expect(result.appliedRules).toContain('generic-trim');
      });
    });

    describe('none profile', () => {
      it('should not apply any rules', () => {
        const text = 'Clean text with $M and êercado';
        const result = normalizer.normalize(text, 'none');

        expect(result.normalizedText).toBe(text);
        expect(result.appliedRules).toHaveLength(0);
        expect(result.changesCount).toBe(0);
      });
    });

    it('should handle empty text', () => {
      const result = normalizer.normalize('', 'mercadopago-custom-font');

      expect(result.normalizedText).toBe('');
      expect(result.appliedRules).toHaveLength(0);
      expect(result.changesCount).toBe(0);
    });
  });

  describe('getRules', () => {
    it('should return rules for mercadopago-custom-font profile', () => {
      const rules = normalizer.getRules('mercadopago-custom-font');

      expect(rules.length).toBeGreaterThan(0);
      expect(rules.every((r) => r.enabled)).toBe(true);
    });

    it('should return rules for generic-latin-fix profile', () => {
      const rules = normalizer.getRules('generic-latin-fix');

      expect(rules.length).toBeGreaterThan(0);
    });

    it('should return empty array for none profile', () => {
      const rules = normalizer.getRules('none');

      expect(rules).toHaveLength(0);
    });
  });

  describe('addRule', () => {
    it('should add custom rule to profile', () => {
      const customNormalizer = new TextNormalizer();
      const customRule = {
        id: 'custom-rule',
        pattern: /test/g,
        replacement: 'TEST',
        description: 'Test rule',
        enabled: true,
      };

      customNormalizer.addRule('generic-latin-fix', customRule);
      const rules = customNormalizer.getRules('generic-latin-fix');

      expect(rules).toContainEqual(customRule);
    });
  });

  describe('disableRule', () => {
    it('should disable specific rule', () => {
      const customNormalizer = new TextNormalizer();
      customNormalizer.disableRule('mercadopago-custom-font', 'mp-currency-fix');

      const text = '$M 100';
      const result = customNormalizer.normalize(text, 'mercadopago-custom-font');

      expect(result.normalizedText).toBe('$M 100');
      expect(result.appliedRules).not.toContain('mp-currency-fix');
    });
  });

  describe('enableRule', () => {
    it('should enable previously disabled rule', () => {
      const customNormalizer = new TextNormalizer();
      customNormalizer.disableRule('mercadopago-custom-font', 'mp-currency-fix');
      customNormalizer.enableRule('mercadopago-custom-font', 'mp-currency-fix');

      const text = '$M 100';
      const result = customNormalizer.normalize(text, 'mercadopago-custom-font');

      expect(result.normalizedText).toBe('R$ 100');
      expect(result.appliedRules).toContain('mp-currency-fix');
    });
  });
});
