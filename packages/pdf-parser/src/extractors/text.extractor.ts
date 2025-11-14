import type { ExtractedText } from '../types.js';
import { TextExtractionOrchestrator } from './text-extraction.orchestrator.js';

export async function extractTextFromPdf(
  pdfBuffer: Buffer,
  password?: string
): Promise<ExtractedText> {
  // Create a new orchestrator instance for each extraction to avoid shared state issues
  const orchestrator = new TextExtractionOrchestrator(password);
  const orchestrationResult = await orchestrator.extract(pdfBuffer);
  const extraction = orchestrationResult.result;

  return {
    pages: extraction.text.split('\n'),
    fullText: extraction.normalizedText || extraction.text,
    normalizedText: extraction.normalizedText,
    pageCount: extraction.metadata.pageCount,
    extractionMetadata: {
      strategy: extraction.strategy,
      confidence: extraction.confidence,
      fontIssueProfile: extraction.fontIssueProfile,
      appliedRules: extraction.appliedRules,
      processingTimeMs: extraction.metadata.processingTimeMs,
    },
  };
}
