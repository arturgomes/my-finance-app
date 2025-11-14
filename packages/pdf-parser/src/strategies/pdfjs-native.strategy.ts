import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { PasswordResponses } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { FontIssueDetector } from '../detectors/font-issue.detector.js';
import type { ExtractionResult } from '../types.js';
import { logger } from '../utils/logger.js';
import type { ExtractionStrategy } from './extraction.strategy.js';

export type PdfjsOptions = {
  password?: string;
  onPasswordNeeded?: (attempt: number) => Promise<string | null>;
};

export class PdfjsNativeStrategy implements ExtractionStrategy {
  readonly name = 'pdfjs-native';
  readonly priority = 1;

  private fontIssueDetector: FontIssueDetector;
  private options: PdfjsOptions;

  constructor(options: PdfjsOptions = {}) {
    logger.debug(
      'PdfjsNativeStrategy - password:',
      options.password ? `*** (length: ${options.password.length})` : 'none'
    );
    this.fontIssueDetector = new FontIssueDetector();
    this.options = options;
  }

  async canHandle(_pdfBuffer: Buffer): Promise<boolean> {
    return true;
  }

  async extract(pdfBuffer: Buffer): Promise<ExtractionResult> {
    const startTime = Date.now();
    const data = new Uint8Array(pdfBuffer);

    logger.debug(
      'PdfjsNativeStrategy - password provided:',
      this.options.password ? `*** (length: ${this.options.password.length})` : 'none'
    );

    const loadingTask = pdfjsLib.getDocument({
      data,
      password: this.options.password, // Initial password if provided
      standardFontDataUrl: undefined,
      useSystemFonts: false, // Don't use system fonts - use built-in renderer
      disableFontFace: true, // Use built-in font renderer instead of OpenType conversion
      verbosity: 0, // Silence warnings about missing fonts
    });

    // Handle password-protected PDFs
    let passwordAttempt = 0;
    let passwordError: Error | null = null;

    loadingTask.onPassword = async (updatePassword: (password: string) => void, reason: number) => {
      passwordAttempt++;

      logger.debug(
        'PdfjsNativeStrategy - onPassword called - Reason:',
        reason === PasswordResponses.NEED_PASSWORD ? 'NEED_PASSWORD' : 'INCORRECT_PASSWORD',
        'Attempt:',
        passwordAttempt
      );

      if (reason === PasswordResponses.NEED_PASSWORD) {
        // PDF needs password - if we have one, provide it
        if (this.options.password) {
          logger.debug('PdfjsNativeStrategy - providing password');
          updatePassword(this.options.password);
          return;
        }
      } else if (reason === PasswordResponses.INCORRECT_PASSWORD) {
        // Password was wrong - try callback if available
        logger.debug('PdfjsNativeStrategy - password was incorrect');
        if (this.options.onPasswordNeeded) {
          const newPassword = await this.options.onPasswordNeeded(passwordAttempt);
          if (newPassword) {
            updatePassword(newPassword);
            return;
          }
        }
      }

      // No password available - store error and cancel loading
      logger.debug('PdfjsNativeStrategy - no password available, canceling');
      passwordError = new Error(`PDF requires password (attempt ${passwordAttempt})`);
      loadingTask.destroy();
    };

    let pdfDocument;
    try {
      pdfDocument = await loadingTask.promise;
    } catch (error) {
      // If we stored a password error, throw that instead of the generic error
      if (passwordError) {
        throw passwordError;
      }
      throw error;
    }

    const pageCount = pdfDocument.numPages;
    const pages: string[] = [];
    const fonts: string[] = [];

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdfDocument.getPage(pageNum);
      // Don't normalize text - we want raw character codes for our custom normalizer
      const textContent = await page.getTextContent({
        disableNormalization: true,
      });

      const pageText = textContent.items
        .map((item) => {
          if ('str' in item) {
            if ('fontName' in item && item.fontName) {
              if (!fonts.includes(item.fontName)) {
                fonts.push(item.fontName);
              }
            }
            return item.str;
          }
          return '';
        })
        .join(' ');

      pages.push(pageText);
    }

    const fullText = pages.join('\n');
    const fontIssueResult = this.fontIssueDetector.detect(fullText, fonts);

    const processingTimeMs = Date.now() - startTime;

    const confidence = this.calculateConfidence(fontIssueResult.confidence);

    return {
      text: fullText,
      confidence,
      strategy: 'pdfjs-native',
      fontIssueProfile: fontIssueResult.profile,
      metadata: {
        pageCount,
        fonts,
        processingTimeMs,
        extractionDate: new Date(),
      },
    };
  }

  private calculateConfidence(fontIssueConfidence: number): number {
    return Math.max(0, 1 - fontIssueConfidence);
  }
}
