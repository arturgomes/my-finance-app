import type { FontIssueDetectionResult, FontIssueProfile } from '../types.js';

type DetectionPattern = {
  pattern: RegExp;
  profile: FontIssueProfile;
  weight: number;
  description: string;
};

const DETECTION_PATTERNS: DetectionPattern[] = [
  // Mercado Pago specific patterns
  {
    pattern: /\$M/g,
    profile: 'mercadopago-custom-font',
    weight: 0.3,
    description: 'Currency symbol substitution: $M → R$',
  },
  {
    pattern: /ê[A-Z]/g,
    profile: 'mercadopago-custom-font',
    weight: 0.25,
    description: 'Character transposition: ê[A-Z] → M[A-Z]',
  },
  {
    pattern: /õ[A-Z]/g,
    profile: 'mercadopago-custom-font',
    weight: 0.25,
    description: 'Character substitution: õ → D',
  },
  {
    pattern: /6[A-Z]/g,
    profile: 'mercadopago-custom-font',
    weight: 0.25,
    description: 'Character substitution: 6 → C (6ompra → Compra)',
  },
  {
    pattern: /k[A-Z]/g,
    profile: 'mercadopago-custom-font',
    weight: 0.2,
    description: 'Character substitution: k → N',
  },
  {
    pattern: /\$[A-Z]/g,
    profile: 'mercadopago-custom-font',
    weight: 0.25,
    description: 'Character substitution: $ → R',
  },
  {
    pattern: /\d[A-Zí%J]+\d/g,
    profile: 'mercadopago-custom-font',
    weight: 0.2,
    description: 'Numeric corruption with letters',
  },
  {
    pattern: /\bê e r c a d o\b/gi,
    profile: 'mercadopago-custom-font',
    weight: 0.25,
    description: 'Extra spacing in accented words (Mercado)',
  },
  {
    pattern: /[àáâãäèéêëìíîïòóôõöùúûü]{2,}/gi,
    profile: 'generic-latin-fix',
    weight: 0.15,
    description: 'Multiple consecutive accented characters',
  },
];

const CUSTOM_FONT_PATTERNS = [/g_d\d+_f\d+/, /CustomFont/, /font-[a-f0-9]+/];

export class FontIssueDetector {
  detect(text: string, fonts: string[] = []): FontIssueDetectionResult {
    const detectedPatterns: string[] = [];
    let totalWeight = 0;

    for (const { pattern, weight, description } of DETECTION_PATTERNS) {
      const matches = text.match(pattern);
      if (matches && matches.length > 0) {
        detectedPatterns.push(description);
        totalWeight += weight * Math.min(matches.length / 5, 1);
      }
    }

    const detectedFonts = fonts.filter((font) =>
      CUSTOM_FONT_PATTERNS.some((pattern) => pattern.test(font))
    );

    if (detectedFonts.length > 0) {
      totalWeight += 0.2;
    }

    const confidence = Math.min(totalWeight, 1);

    const profile = this.determineProfile(detectedPatterns, detectedFonts, confidence);

    return {
      profile,
      confidence,
      detectedFonts,
      detectedPatterns,
    };
  }

  private determineProfile(
    patterns: string[],
    fonts: string[],
    confidence: number
  ): FontIssueProfile {
    if (confidence < 0.2) {
      return 'none';
    }

    // Check for MP-specific patterns (currency, character substitutions)
    const mercadoPagoKeywords = ['$M', 'õ → D', '6 → C', 'k → N', '$ → R', 'ê[A-Z]', 'mercado'];
    const hasMercadoPagoPattern = patterns.some((p) =>
      mercadoPagoKeywords.some((kw) => p.toLowerCase().includes(kw.toLowerCase()))
    );
    const hasMercadoPagoFont = fonts.some((f) => /g_d\d+_f\d+/.test(f));

    if (hasMercadoPagoPattern || hasMercadoPagoFont) {
      return 'mercadopago-custom-font';
    }

    if (confidence >= 0.3) {
      return 'generic-latin-fix';
    }

    return 'none';
  }
}
