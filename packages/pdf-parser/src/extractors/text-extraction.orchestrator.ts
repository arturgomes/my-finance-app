import type { ExtractionStrategy } from '../strategies/extraction.strategy.js';
import { PdfjsNativeStrategy } from '../strategies/pdfjs-native.strategy.js';
import { PdfjsNormalizedStrategy } from '../strategies/pdfjs-normalized.strategy.js';
import type { ExtractionResult, StrategyConfig } from '../types.js';
import { logger } from '../utils/logger.js';

type StrategyFailure = {
  strategy: string;
  error: string;
  reason: 'cannotHandle' | 'timeout' | 'error';
};

type OrchestrationResult = {
  result: ExtractionResult;
  attemptedStrategies: string[];
  fallbacksUsed: number;
  failures?: StrategyFailure[];
};

export class TextExtractionOrchestrator {
  private strategies: ExtractionStrategy[];
  private config: Map<string, StrategyConfig>;

  constructor(password?: string) {
    logger.debug(
      'Orchestrator - password:',
      password ? `*** (length: ${password.length})` : 'none'
    );
    this.strategies = [
      new PdfjsNativeStrategy({ password }),
      new PdfjsNormalizedStrategy(password),
    ];

    this.strategies.sort((a, b) => a.priority - b.priority);

    this.config = new Map([
      [
        'pdfjs-native',
        {
          enabled: true,
          timeout: 5000,
          priority: 1,
          minConfidence: 0.8,
        },
      ],
      [
        'pdfjs-normalized',
        {
          enabled: true,
          timeout: 10000,
          priority: 2,
          minConfidence: 0.7,
        },
      ],
    ]);
  }

  async extract(pdfBuffer: Buffer): Promise<OrchestrationResult> {
    const attemptedStrategies: string[] = [];
    const failures: StrategyFailure[] = [];
    let bestResult: ExtractionResult | null = null;
    let fallbacksUsed = 0;

    for (const strategy of this.strategies) {
      const config = this.config.get(strategy.name);

      if (!config?.enabled) {
        continue;
      }

      try {
        const canHandle = await this.withTimeout(strategy.canHandle(pdfBuffer), config.timeout);

        if (!canHandle) {
          failures.push({
            strategy: strategy.name,
            error: 'Strategy cannot handle this PDF',
            reason: 'cannotHandle',
          });
          continue;
        }

        attemptedStrategies.push(strategy.name);

        const result = await this.withTimeout(strategy.extract(pdfBuffer), config.timeout);

        if (!bestResult || result.confidence > bestResult.confidence) {
          bestResult = result;
        }

        if (result.confidence >= config.minConfidence) {
          break;
        }

        fallbacksUsed++;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const isTimeout = errorMessage === 'Timeout';

        logger.error(`Strategy ${strategy.name} failed:`, error);

        failures.push({
          strategy: strategy.name,
          error: errorMessage,
          reason: isTimeout ? 'timeout' : 'error',
        });

        fallbacksUsed++;
      }
    }

    if (!bestResult) {
      const failureDetails = failures.map((f) => `${f.strategy}: ${f.error}`).join('; ');
      throw new Error(`All extraction strategies failed: ${failureDetails}`);
    }

    return {
      result: bestResult,
      attemptedStrategies,
      fallbacksUsed,
      failures: failures.length > 0 ? failures : undefined,
    };
  }

  addStrategy(strategy: ExtractionStrategy, config: StrategyConfig): void {
    this.strategies.push(strategy);
    this.strategies.sort((a, b) => a.priority - b.priority);
    this.config.set(strategy.name, config);
  }

  getStrategies(): ExtractionStrategy[] {
    return [...this.strategies];
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Timeout')), timeoutMs)),
    ]);
  }
}
