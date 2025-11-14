import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExtractionStrategy } from '../strategies/extraction.strategy.js';
import type { ExtractionResult, StrategyConfig } from '../types.js';
import { TextExtractionOrchestrator } from './text-extraction.orchestrator.js';

class MockStrategy implements ExtractionStrategy {
  readonly name: string;
  readonly priority: number;
  private mockResult: ExtractionResult;
  private mockCanHandle: boolean;

  constructor(name: string, priority: number, result: ExtractionResult, canHandle = true) {
    this.name = name;
    this.priority = priority;
    this.mockResult = result;
    this.mockCanHandle = canHandle;
  }

  async canHandle(_pdfBuffer: Buffer): Promise<boolean> {
    return this.mockCanHandle;
  }

  async extract(_pdfBuffer: Buffer): Promise<ExtractionResult> {
    return this.mockResult;
  }
}

describe('TextExtractionOrchestrator', () => {
  let pdfBuffer: Buffer;

  beforeEach(() => {
    pdfBuffer = Buffer.from('mock pdf content');
  });

  describe('extract', () => {
    it('should use strategy and return result', async () => {
      const orchestrator = new TextExtractionOrchestrator();
      const mockResult: ExtractionResult = {
        text: 'Test',
        confidence: 0.9,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const mockStrategy = new MockStrategy('test-strategy', 0, mockResult);
      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 0,
        minConfidence: 0.8,
      };

      orchestrator.addStrategy(mockStrategy, config);
      const result = await orchestrator.extract(pdfBuffer);

      expect(result.result).toBeDefined();
      expect(result.attemptedStrategies).toContain('test-strategy');
      expect(result.result.confidence).toBeGreaterThanOrEqual(0);
    });

    it('should fallback to next strategy if confidence is low', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();
      const lowConfidenceResult: ExtractionResult = {
        text: 'Low confidence text',
        confidence: 0.5,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'mercadopago-custom-font',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const mockStrategy = new MockStrategy('mock-low', 0, lowConfidenceResult);
      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 0,
        minConfidence: 0.9,
      };

      mockOrchestrator.addStrategy(mockStrategy, config);

      const result = await mockOrchestrator.extract(pdfBuffer);

      expect(result.fallbacksUsed).toBeGreaterThan(0);
    });

    it('should return best result when multiple strategies attempted', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();

      const result1: ExtractionResult = {
        text: 'Result 1',
        confidence: 0.6,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const result2: ExtractionResult = {
        text: 'Result 2',
        confidence: 0.9,
        strategy: 'pdfjs-normalized',
        fontIssueProfile: 'mercadopago-custom-font',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 150,
          extractionDate: new Date(),
        },
      };

      const strategy1 = new MockStrategy('mock-1', 1, result1);
      const strategy2 = new MockStrategy('mock-2', 2, result2);

      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 1,
        minConfidence: 0.95,
      };

      mockOrchestrator.addStrategy(strategy1, config);
      mockOrchestrator.addStrategy(strategy2, config);

      const result = await mockOrchestrator.extract(pdfBuffer);

      expect(result.result.confidence).toBe(0.9);
      expect(result.result.strategy).toBe('pdfjs-normalized');
    });

    it('should skip disabled strategies', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();

      const result1: ExtractionResult = {
        text: 'Enabled result',
        confidence: 0.9,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const result2: ExtractionResult = {
        text: 'Disabled result',
        confidence: 0.8,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const disabledStrategy = new MockStrategy('mock-disabled', 0, result2);
      const enabledStrategy = new MockStrategy('mock-enabled', 1, result1);
      const disabledConfig: StrategyConfig = {
        enabled: false,
        timeout: 5000,
        priority: 0,
        minConfidence: 0.8,
      };
      const enabledConfig: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 1,
        minConfidence: 0.8,
      };

      mockOrchestrator.addStrategy(disabledStrategy, disabledConfig);
      mockOrchestrator.addStrategy(enabledStrategy, enabledConfig);
      const result = await mockOrchestrator.extract(pdfBuffer);

      expect(result.attemptedStrategies).not.toContain('mock-disabled');
      expect(result.attemptedStrategies).toContain('mock-enabled');
    });

    it('should skip strategies that cannot handle the PDF', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();

      const result1: ExtractionResult = {
        text: 'Can handle',
        confidence: 0.9,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const result2: ExtractionResult = {
        text: 'Cannot handle',
        confidence: 0.8,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const cannotHandleStrategy = new MockStrategy('mock-cannot-handle', 0, result2, false);
      const canHandleStrategy = new MockStrategy('mock-can-handle', 1, result1);
      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 1,
        minConfidence: 0.8,
      };

      mockOrchestrator.addStrategy(cannotHandleStrategy, config);
      mockOrchestrator.addStrategy(canHandleStrategy, config);
      const result = await mockOrchestrator.extract(pdfBuffer);

      expect(result.attemptedStrategies).not.toContain('mock-cannot-handle');
      expect(result.attemptedStrategies).toContain('mock-can-handle');
    });

    it('should handle strategy errors and continue', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();

      const failingStrategy: ExtractionStrategy = {
        name: 'failing-strategy',
        priority: 0,
        canHandle: async () => true,
        extract: async () => {
          throw new Error('Strategy failed');
        },
      };

      const successResult: ExtractionResult = {
        text: 'Success',
        confidence: 0.8,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const successStrategy = new MockStrategy('success-strategy', 1, successResult);

      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 1,
        minConfidence: 0.8,
      };

      mockOrchestrator.addStrategy(failingStrategy, config);
      mockOrchestrator.addStrategy(successStrategy, config);

      const result = await mockOrchestrator.extract(pdfBuffer);

      expect(result.result.text).toBe('Success');
      expect(result.fallbacksUsed).toBeGreaterThan(0);
    });

    it('should throw error if all strategies fail', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();

      const failingStrategy: ExtractionStrategy = {
        name: 'failing',
        priority: 1,
        canHandle: async () => true,
        extract: async () => {
          throw new Error('Failed');
        },
      };

      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 1,
        minConfidence: 0.8,
      };

      mockOrchestrator.addStrategy(failingStrategy, config);

      await expect(mockOrchestrator.extract(pdfBuffer)).rejects.toThrow(
        'All extraction strategies failed'
      );
    });

    it('should respect timeout configuration', async () => {
      const mockOrchestrator = new TextExtractionOrchestrator();

      const slowStrategy: ExtractionStrategy = {
        name: 'slow',
        priority: 1,
        canHandle: async () => true,
        extract: async () => {
          await new Promise((resolve) => setTimeout(resolve, 10000));
          return {
            text: 'Never reached',
            confidence: 1,
            strategy: 'pdfjs-native',
            fontIssueProfile: 'none',
            metadata: {
              pageCount: 1,
              fonts: [],
              processingTimeMs: 10000,
              extractionDate: new Date(),
            },
          };
        },
      };

      const config: StrategyConfig = {
        enabled: true,
        timeout: 100,
        priority: 1,
        minConfidence: 0.8,
      };

      mockOrchestrator.addStrategy(slowStrategy, config);

      await expect(mockOrchestrator.extract(pdfBuffer)).rejects.toThrow();
    });
  });

  describe('addStrategy', () => {
    it('should add new strategy and sort by priority', () => {
      const orchestrator = new TextExtractionOrchestrator();
      const result: ExtractionResult = {
        text: 'Test',
        confidence: 0.9,
        strategy: 'pdfjs-native',
        fontIssueProfile: 'none',
        metadata: {
          pageCount: 1,
          fonts: [],
          processingTimeMs: 100,
          extractionDate: new Date(),
        },
      };

      const strategy = new MockStrategy('custom', 0, result);
      const config: StrategyConfig = {
        enabled: true,
        timeout: 5000,
        priority: 0,
        minConfidence: 0.8,
      };

      orchestrator.addStrategy(strategy, config);
      const strategies = orchestrator.getStrategies();

      expect(strategies).toContainEqual(strategy);
      expect(strategies[0].priority).toBeLessThanOrEqual(strategies[1].priority);
    });
  });

  describe('getStrategies', () => {
    it('should return all registered strategies', () => {
      const orchestrator = new TextExtractionOrchestrator();
      const strategies = orchestrator.getStrategies();

      expect(strategies.length).toBeGreaterThan(0);
      expect(strategies.every((s) => s.name && s.priority !== undefined)).toBe(true);
    });
  });
});
