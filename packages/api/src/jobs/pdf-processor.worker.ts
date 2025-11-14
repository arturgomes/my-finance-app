import { generateImportJSON, parsePdfStatement } from '@my-billings/pdf-parser';
import { type Job, Worker } from 'bullmq';
import { env } from '../config/env.js';
import {
  PDF_JOB_OPTIONS,
  PDF_QUEUE_NAME,
  type PdfJobData,
  type PdfJobError,
  type PdfJobResult,
} from '../types/pdf-job.types.js';
import { logger } from '../utils/logger.js';

const processPdfJob = async (job: Job<PdfJobData>): Promise<PdfJobResult | PdfJobError> => {
  const { pdfBuffer: pdfBase64, bankHint, password } = job.data;

  // Convert base64 string back to Buffer
  const pdfBuffer = Buffer.from(pdfBase64, 'base64');

  logger.info(`Processing PDF job ${job.id}`, {
    bankHint,
    bufferSize: pdfBuffer.length,
  });

  try {
    // Update progress
    await job.updateProgress(25);

    // Parse the PDF
    const parseResult = await parsePdfStatement(pdfBuffer, bankHint, password);

    await job.updateProgress(75);

    if (!parseResult.success) {
      logger.warn(`PDF parsing failed for job ${job.id}:`, parseResult.error);
      return {
        success: false,
        error: parseResult.error || {
          code: 'PARSE_FAILED',
          message: 'PDF parsing failed',
        },
      };
    }

    // Generate import JSON
    const importJSON = generateImportJSON(parseResult);

    await job.updateProgress(90);

    if (!importJSON) {
      logger.error(`JSON conversion failed for job ${job.id}`);
      return {
        success: false,
        error: {
          code: 'JSON_CONVERSION_FAILED',
          message: 'Failed to convert parsed data to import format',
        },
      };
    }

    await job.updateProgress(100);

    logger.info(`PDF job ${job.id} completed successfully`);

    return {
      success: true,
      data: {
        bankDetected: parseResult.data?.bank,
        confidence: parseResult.confidence,
        parsed: importJSON,
        warnings: parseResult.warnings,
      },
      metadata: parseResult.metadata,
    };
  } catch (error) {
    logger.error(`Unexpected error in PDF job ${job.id}:`, error);

    return {
      success: false,
      error: {
        code: 'PROCESSING_ERROR',
        message: error instanceof Error ? error.message : 'An unexpected error occurred',
        details: error,
      },
    };
  }
};

let worker: Worker<PdfJobData, PdfJobResult | PdfJobError> | null = null;

export const startPdfWorker = (): Worker<PdfJobData, PdfJobResult | PdfJobError> => {
  if (worker) {
    logger.warn('PDF worker already running');
    return worker;
  }

  const redisUrl = new URL(env.REDIS_URL);

  worker = new Worker<PdfJobData, PdfJobResult | PdfJobError>(PDF_QUEUE_NAME, processPdfJob, {
    connection: {
      host: redisUrl.hostname,
      port: Number(redisUrl.port) || 6379,
      password: redisUrl.password || undefined,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    },
    concurrency: 2, // Process 2 PDFs concurrently
    limiter: {
      max: 10, // Max 10 jobs
      duration: 60000, // Per minute
    },
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        return PDF_JOB_OPTIONS.backoff.delay * 2 ** (attemptsMade - 1);
      },
    },
  });

  worker.on('completed', (job: Job<PdfJobData>) => {
    logger.info(`PDF job ${job.id} completed`);
  });

  worker.on('failed', (job: Job<PdfJobData> | undefined, error: Error) => {
    if (job) {
      logger.error(`PDF job ${job.id} failed after ${job.attemptsMade} attempts:`, error);
    } else {
      logger.error('PDF job failed (job undefined):', error);
    }
  });

  worker.on('error', (error: Error) => {
    logger.error('PDF worker error:', error);
  });

  logger.info('PDF worker started successfully');

  return worker;
};

export const stopPdfWorker = async (): Promise<void> => {
  if (worker) {
    await worker.close();
    worker = null;
    logger.info('PDF worker stopped gracefully');
  }
};
