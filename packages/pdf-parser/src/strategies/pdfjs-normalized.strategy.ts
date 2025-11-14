import { TextNormalizer } from '../normalizers/text.normalizer.js';
import type { ExtractionResult } from '../types.js';
import type { ExtractionStrategy } from './extraction.strategy.js';
import { PdfjsNativeStrategy } from './pdfjs-native.strategy.js';

export class PdfjsNormalizedStrategy implements ExtractionStrategy {
  readonly name = 'pdfjs-normalized';
  readonly priority = 2;

  private nativeStrategy: PdfjsNativeStrategy;
  private textNormalizer: TextNormalizer;
  private cachedNativeResult: ExtractionResult | null = null;
  private cacheKey: string | null = null;

  constructor(password?: string) {
    this.nativeStrategy = new PdfjsNativeStrategy({ password });
    this.textNormalizer = new TextNormalizer();
  }

  async canHandle(pdfBuffer: Buffer): Promise<boolean> {
    const result = await this.getCachedNativeResult(pdfBuffer);
    return result.fontIssueProfile !== 'none' && result.confidence < 0.8;
  }

  async extract(pdfBuffer: Buffer): Promise<ExtractionResult> {
    const startTime = Date.now();

    const nativeResult = await this.getCachedNativeResult(pdfBuffer);

    if (nativeResult.fontIssueProfile === 'none') {
      return {
        ...nativeResult,
        strategy: 'pdfjs-normalized',
      };
    }

    const normalizationResult = this.textNormalizer.normalize(
      nativeResult.text,
      nativeResult.fontIssueProfile
    );

    const processingTimeMs = Date.now() - startTime;

    const confidence = this.calculateConfidence(
      nativeResult.confidence,
      normalizationResult.changesCount
    );

    return {
      text: nativeResult.text,
      normalizedText: normalizationResult.normalizedText,
      confidence,
      strategy: 'pdfjs-normalized',
      fontIssueProfile: nativeResult.fontIssueProfile,
      appliedRules: normalizationResult.appliedRules,
      metadata: {
        ...nativeResult.metadata,
        processingTimeMs,
      },
    };
  }

  private async getCachedNativeResult(pdfBuffer: Buffer): Promise<ExtractionResult> {
    const key = pdfBuffer.toString('base64', 0, 100);

    if (this.cacheKey === key && this.cachedNativeResult) {
      return this.cachedNativeResult;
    }

    const result = await this.nativeStrategy.extract(pdfBuffer);
    this.cachedNativeResult = result;
    this.cacheKey = key;

    return result;
  }

  private calculateConfidence(baseConfidence: number, changesCount: number): number {
    const normalizationBoost = Math.min(changesCount * 0.05, 0.3);
    return Math.min(baseConfidence + normalizationBoost, 0.95);
  }
}
