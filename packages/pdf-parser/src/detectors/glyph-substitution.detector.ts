/**
 * Glyph Substitution Detector
 *
 * Detects PDFs where Unicode characters are mapped to wrong glyphs.
 * Common causes:
 * - PDF exported/saved by macOS Preview
 * - Custom fonts without proper ToUnicode CMap
 * - Font subsetting gone wrong
 *
 * Strategy:
 * 1. Analyze character frequency and context
 * 2. Detect anomalous patterns (e.g., accented chars in ALL-CAPS)
 * 3. Build substitution map dynamically
 */

export type GlyphSubstitution = {
  char: string;
  unicode: number;
  substitution: string;
  confidence: number;
  reason: string;
};

export type GlyphSubstitutionProfile = {
  detected: boolean;
  substitutions: GlyphSubstitution[];
  confidence: number;
  patterns: string[];
};

export class GlyphSubstitutionDetector {
  /**
   * Detect glyph substitution issues in extracted text
   */
  detect(text: string): GlyphSubstitutionProfile {
    const substitutions: GlyphSubstitution[] = [];
    const patterns: string[] = [];

    // Pattern 1: Accented characters in ALL-CAPS contexts
    const accentedInCaps = this.detectAccentedInAllCaps(text);
    if (accentedInCaps.length > 0) {
      substitutions.push(...accentedInCaps);
      patterns.push('accented-in-caps');
    }

    // Pattern 2: Common symbols in letter contexts
    const symbolsAsLetters = this.detectSymbolsAsLetters(text);
    if (symbolsAsLetters.length > 0) {
      substitutions.push(...symbolsAsLetters);
      patterns.push('symbols-as-letters');
    }

    // Pattern 3: Digits in word-start positions
    const digitsAsLetters = this.detectDigitsAsLetters(text);
    if (digitsAsLetters.length > 0) {
      substitutions.push(...digitsAsLetters);
      patterns.push('digits-as-letters');
    }

    // Pattern 4: Unusual character frequency
    const frequencyAnomalies = this.detectFrequencyAnomalies(text);
    if (frequencyAnomalies.length > 0) {
      substitutions.push(...frequencyAnomalies);
      patterns.push('frequency-anomalies');
    }

    const detected = substitutions.length > 0;
    const confidence = this.calculateConfidence(substitutions, patterns);

    return {
      detected,
      substitutions,
      confidence,
      patterns,
    };
  }

  /**
   * Pattern 1: Detect accented characters appearing in ALL-CAPS words
   * Example: "êE$6AõO" contains ê and õ which shouldn't be in all-caps contexts
   */
  private detectAccentedInAllCaps(text: string): GlyphSubstitution[] {
    const substitutions: GlyphSubstitution[] = [];

    // Find all-caps words containing accented characters
    const pattern = /\b[A-ZÀ-ÿ$*+]{3,}\b/g;
    const matches = text.match(pattern) || [];

    // Count frequency of accented chars in all-caps contexts
    const accentedChars = new Map<string, number>();
    const accentedCharPattern = /[êéèëõôóòöûùüúíìïîáàäâãñç]/g;

    for (const match of matches) {
      const found = match.match(accentedCharPattern);
      if (found) {
        for (const char of found) {
          accentedChars.set(char, (accentedChars.get(char) || 0) + 1);
        }
      }
    }

    // Known mappings for common substitutions
    const knownMappings: Record<string, string> = {
      ê: 'M',
      õ: 'D',
    };

    for (const [char, count] of accentedChars) {
      if (count >= 3) {
        // Appears at least 3 times
        substitutions.push({
          char,
          unicode: char.charCodeAt(0),
          substitution: knownMappings[char] || '?',
          confidence: Math.min(count / 10, 1),
          reason: `Accented char '${char}' appears ${count} times in ALL-CAPS contexts`,
        });
      }
    }

    return substitutions;
  }

  /**
   * Pattern 2: Detect common symbols ($, *, +, =) used as letters
   */
  private detectSymbolsAsLetters(text: string): GlyphSubstitution[] {
    const substitutions: GlyphSubstitution[] = [];

    // Known symbol substitutions from analysis
    const symbolMappings = [
      { char: '$', sub: 'R', pattern: /\$[A-Z]/g },
      { char: '*', sub: 'ç', pattern: /\*[a-z]/g },
      { char: '+', sub: 'F', pattern: /\+[A-Z]/g },
      { char: '=', sub: '.', pattern: /=[A-Z]/g },
      { char: 'y', sub: '*', pattern: /[A-Z]y[A-Z]/g }, // MPy → MP*
    ];

    for (const { char, sub, pattern } of symbolMappings) {
      const matches = text.match(pattern);
      if (matches && matches.length >= 2) {
        substitutions.push({
          char,
          unicode: char.charCodeAt(0),
          substitution: sub,
          confidence: Math.min(matches.length / 10, 0.9),
          reason: `Symbol '${char}' appears ${matches.length} times before/between letters`,
        });
      }
    }

    return substitutions;
  }

  /**
   * Pattern 3: Detect digits appearing at word boundaries (6ompra, etc.)
   */
  private detectDigitsAsLetters(text: string): GlyphSubstitution[] {
    const substitutions: GlyphSubstitution[] = [];

    const digitMappings = [{ char: '6', sub: 'C', pattern: /\b6[A-Za-z]/g }];

    for (const { char, sub, pattern } of digitMappings) {
      const matches = text.match(pattern);
      if (matches && matches.length >= 2) {
        substitutions.push({
          char,
          unicode: char.charCodeAt(0),
          substitution: sub,
          confidence: Math.min(matches.length / 10, 0.8),
          reason: `Digit '${char}' appears ${matches.length} times at word start`,
        });
      }
    }

    return substitutions;
  }

  /**
   * Pattern 4: Detect unusual character frequencies
   * Example: Letter 'F' appearing much more than expected
   */
  private detectFrequencyAnomalies(text: string): GlyphSubstitution[] {
    const substitutions: GlyphSubstitution[] = [];

    // Count both uppercase and lowercase frequencies
    const upperCaseFreq = new Map<string, number>();
    const lowerCaseFreq = new Map<string, number>();

    for (const char of text) {
      if (/[A-Z]/.test(char)) {
        upperCaseFreq.set(char, (upperCaseFreq.get(char) || 0) + 1);
      } else if (/[a-z]/.test(char)) {
        lowerCaseFreq.set(char, (lowerCaseFreq.get(char) || 0) + 1);
      }
    }

    const totalUpper = Array.from(upperCaseFreq.values()).reduce((sum, count) => sum + count, 0);
    const totalLower = Array.from(lowerCaseFreq.values()).reduce((sum, count) => sum + count, 0);

    // Known anomalous patterns with thresholds
    const anomalousLetters = [
      { char: 'F', sub: 'I', threshold: 0.08 }, // F > 8% is suspicious
      { char: 'V', sub: 'I', threshold: 0.06 },
      { char: 'X', sub: 'U', threshold: 0.06 },
      { char: 'Z', sub: 'G', threshold: 0.04 },
      { char: 'B', sub: 'Q', threshold: 0.03 },
    ];

    for (const { char, sub, threshold } of anomalousLetters) {
      const count = upperCaseFreq.get(char) || 0;
      const freq = totalUpper > 0 ? count / totalUpper : 0;

      if (freq > threshold && count > 5) {
        substitutions.push({
          char,
          unicode: char.charCodeAt(0),
          substitution: sub,
          confidence: Math.min(freq / threshold, 1),
          reason: `Letter '${char}' frequency (${(freq * 100).toFixed(1)}%) exceeds expected ${threshold * 100}%`,
        });
      }
    }

    // Check for lowercase 'k' which is very rare in Portuguese
    const kCount = lowerCaseFreq.get('k') || 0;
    if (kCount >= 5 && totalLower > 0) {
      const kFreq = kCount / totalLower;
      const expectedK = 0.0002; // k is very rare in Portuguese
      if (kFreq > expectedK * 10) {
        substitutions.push({
          char: 'k',
          unicode: 'k'.charCodeAt(0),
          substitution: 'n',
          confidence: Math.min(kFreq / expectedK / 20, 0.8),
          reason: `Lowercase 'k' appears ${kCount} times (very rare in Portuguese)`,
        });
      }
    }

    return substitutions;
  }

  private calculateConfidence(substitutions: GlyphSubstitution[], patterns: string[]): number {
    if (substitutions.length === 0) return 0;

    const avgConfidence =
      substitutions.reduce((sum, sub) => sum + sub.confidence, 0) / substitutions.length;
    const patternBonus = patterns.length * 0.1;

    return Math.min(avgConfidence + patternBonus, 1);
  }

  /**
   * Build a character substitution map from detected issues
   */
  buildSubstitutionMap(profile: GlyphSubstitutionProfile): Map<string, string> {
    const map = new Map<string, string>();

    for (const sub of profile.substitutions) {
      if (sub.confidence >= 0.3) {
        map.set(sub.char, sub.substitution);
      }
    }

    return map;
  }
}
