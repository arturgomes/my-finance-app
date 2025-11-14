import { describe, expect, it } from 'vitest';
import { FontIssueDetector } from './font-issue.detector.js';

describe('FontIssueDetector', () => {
  const detector = new FontIssueDetector();

  describe('detect', () => {
    it('should detect mercadopago-custom-font profile with currency substitution', () => {
      const text = 'Total: $M 1.234,56';
      const result = detector.detect(text);

      expect(result.profile).toBe('mercadopago-custom-font');
      expect(result.confidence).toBeGreaterThan(0.2);
      expect(result.detectedPatterns).toContain('Currency symbol substitution: $M → R$');
    });

    it('should detect mercadopago-custom-font profile with character transposition', () => {
      const text = 'êercado Pago êibre';
      const result = detector.detect(text);

      expect(result.profile).toBe('mercadopago-custom-font');
      expect(result.confidence).toBeGreaterThan(0.2);
      expect(result.detectedPatterns).toContain('Character transposition: ê[A-Z] → M[A-Z]');
    });

    it('should detect mercadopago-custom-font profile with numeric corruption', () => {
      const text = 'Data: 15í10í2024 Valor: 123A456';
      const result = detector.detect(text);

      expect(result.profile).toBe('mercadopago-custom-font');
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.detectedPatterns.length).toBeGreaterThan(0);
    });

    it('should detect mercadopago-custom-font profile with spaced word', () => {
      const text = 'ê e r c a d o Livre';
      const result = detector.detect(text);

      expect(result.profile).toBe('mercadopago-custom-font');
      expect(result.confidence).toBeGreaterThan(0.2);
      expect(result.detectedPatterns).toContain('Extra spacing in accented words (Mercado)');
    });

    it('should detect custom fonts and increase confidence', () => {
      const text = 'Normal text';
      const fonts = ['g_d0_f1', 'g_d0_f2'];
      const result = detector.detect(text, fonts);

      expect(result.confidence).toBeGreaterThan(0);
      expect(result.detectedFonts).toEqual(fonts);
    });

    it('should return none profile for clean text', () => {
      const text = 'Clean text without issues. Normal R$ 123,45';
      const result = detector.detect(text);

      expect(result.profile).toBe('none');
      expect(result.confidence).toBeLessThan(0.2);
      expect(result.detectedPatterns).toHaveLength(0);
    });

    it('should detect generic-latin-fix profile for multiple accented chars', () => {
      const text = 'Açúcar, àáâã e outros';
      const result = detector.detect(text);

      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should cap confidence at 1.0', () => {
      const text = '$M $M $M êercado ê e r c a d o 123í456 789%012';
      const result = detector.detect(text, ['g_d0_f1', 'g_d0_f2']);

      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it('should handle empty text', () => {
      const result = detector.detect('');

      expect(result.profile).toBe('none');
      expect(result.confidence).toBe(0);
      expect(result.detectedPatterns).toHaveLength(0);
    });

    it('should handle text with no fonts provided', () => {
      const text = '$M 100';
      const result = detector.detect(text);

      expect(result.detectedFonts).toHaveLength(0);
      expect(result.confidence).toBeGreaterThan(0);
    });
  });
});
