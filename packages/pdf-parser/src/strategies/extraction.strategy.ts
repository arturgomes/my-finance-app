import type { ExtractionResult } from '../types.js';

export interface ExtractionStrategy {
  readonly name: string;
  readonly priority: number;

  extract(pdfBuffer: Buffer): Promise<ExtractionResult>;
  canHandle(pdfBuffer: Buffer): Promise<boolean>;
}
