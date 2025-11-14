import { type CreditCardImportJSON, convertToImportJSON } from './converters/json.converter.js';
import { extractTextFromPdf } from './extractors/text.extractor.js';
import { ItauParser } from './parsers/itau.parser.js';
import { MercadoPagoParser } from './parsers/mercadopago.parser.js';
import { NubankParser } from './parsers/nubank.parser.js';
import type { BankType, ParseResult } from './types.js';
import { logger } from './utils/logger.js';

const parsers = [new NubankParser(), new ItauParser(), new MercadoPagoParser()];

export async function parsePdfStatement(
  pdfBuffer: Buffer,
  bankHint?: BankType,
  password?: string
): Promise<ParseResult> {
  const startTime = Date.now();

  try {
    const extractedText = await extractTextFromPdf(pdfBuffer, password);

    logger.debug('Extracted text length:', extractedText.fullText.length);
    logger.debug('Has normalized text:', !!extractedText.normalizedText);

    let selectedParser: (typeof parsers)[number] | undefined;

    if (bankHint) {
      selectedParser = parsers.find((p) => p.getBankType() === bankHint);
      logger.debug('Using bank hint:', bankHint, 'Parser found:', !!selectedParser);
    }

    if (!selectedParser) {
      selectedParser = parsers.find((p) => p.canParse(extractedText));
      logger.debug('Auto-detected parser:', selectedParser?.getBankType());
    }

    if (!selectedParser) {
      const detectedBank = detectBank(extractedText.fullText);
      logger.debug('No parser found. Detected bank:', detectedBank);
      return {
        success: false,
        confidence: 0,
        warnings: [],
        error: {
          code: 'UNSUPPORTED_BANK',
          message: 'Could not detect supported bank format',
          detectedBank,
          supportedBanks: ['nubank', 'itau', 'mercadopago'],
        },
        metadata: {
          processingTimeMs: Date.now() - startTime,
          pageCount: extractedText.pageCount,
          transactionCount: 0,
        },
      };
    }

    logger.debug('Parsing with:', selectedParser.getBankType());
    const parserResult = selectedParser.parse(extractedText);

    logger.debug(
      'Parser result - success:',
      parserResult.success,
      'confidence:',
      parserResult.confidence
    );
    if (parserResult.errors.length > 0) {
      logger.debug('Parser errors:', parserResult.errors);
    }

    if (!parserResult.success || !parserResult.data) {
      return {
        success: false,
        confidence: parserResult.confidence,
        warnings: parserResult.errors.map((err) => ({
          field: 'general',
          message: err,
        })),
        error: {
          code: 'PARSING_FAILED',
          message: 'Failed to parse PDF content',
        },
        metadata: {
          processingTimeMs: Date.now() - startTime,
          pageCount: extractedText.pageCount,
          transactionCount: 0,
        },
      };
    }

    return {
      success: true,
      data: parserResult.data,
      confidence: parserResult.confidence,
      warnings: parserResult.errors.map((err) => ({
        field: 'general',
        message: err,
      })),
      metadata: {
        processingTimeMs: Date.now() - startTime,
        pageCount: extractedText.pageCount,
        transactionCount: parserResult.data.transactions.length,
      },
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to read PDF file';
    const isPasswordError = errorMessage.includes('PDF requires password');
    const isExtractionError = errorMessage.includes('All extraction strategies failed');

    // Parse strategy failure details from error message
    let details: Array<{ strategy?: string; error: string; reason?: string }> | undefined;

    if (isExtractionError && errorMessage.includes(':')) {
      const detailsMatch = errorMessage.match(/All extraction strategies failed: (.+)/);
      if (detailsMatch) {
        details = detailsMatch[1].split('; ').map((detail) => {
          const [strategy, ...errorParts] = detail.split(': ');
          return {
            strategy: strategy.trim(),
            error: errorParts.join(': ').trim(),
          };
        });
      }
    }

    return {
      success: false,
      confidence: 0,
      warnings: [],
      error: {
        code: isPasswordError ? 'PASSWORD_PROTECTED' : 'PDF_READ_ERROR',
        message: errorMessage,
        details,
      },
      metadata: {
        processingTimeMs: Date.now() - startTime,
        pageCount: 0,
        transactionCount: 0,
      },
    };
  }
}

export function generateImportJSON(parseResult: ParseResult): CreditCardImportJSON | null {
  if (!parseResult.success || !parseResult.data) {
    return null;
  }

  return convertToImportJSON(parseResult.data);
}

function detectBank(text: string): string | undefined {
  const upperText = text.toUpperCase();

  if (upperText.includes('NUBANK')) return 'Nubank';
  if (upperText.includes('ITAÚ') || upperText.includes('ITAU')) return 'Itaú';
  if (upperText.includes('MERCADO PAGO')) return 'Mercado Pago';
  if (upperText.includes('BRADESCO')) return 'Bradesco';
  if (upperText.includes('SANTANDER')) return 'Santander';
  if (upperText.includes('BANCO DO BRASIL')) return 'Banco do Brasil';

  return undefined;
}

export type { CreditCardImportJSON } from './converters/json.converter.js';
export * from './types.js';
