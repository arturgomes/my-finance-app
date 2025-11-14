import type { CreditCardImportJSON, ParseWarning } from '@my-billings/pdf-parser';

export type PdfJobState = 'pending' | 'processing' | 'completed' | 'failed';

export type PdfJobData = {
  pdfBuffer: string; // base64 encoded PDF for Redis serialization
  bankHint?: 'nubank' | 'itau' | 'mercadopago';
  password?: string;
  userId?: string;
};

export type PdfJobResult = {
  success: true;
  data: {
    bankDetected?: string;
    confidence?: number;
    parsed: CreditCardImportJSON;
    warnings?: ParseWarning[];
  };
  metadata?: Record<string, unknown>;
};

export type PdfJobError = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export type PdfJobStatus = {
  jobId: string;
  state: PdfJobState;
  progress?: number;
  result?: PdfJobResult;
  error?: PdfJobError['error'];
  createdAt: string;
  processedAt?: string;
  failedReason?: string;
  attemptsMade?: number;
};

export type PdfJobResponse = {
  jobId: string;
  statusUrl: string;
  estimatedTime?: number;
};

export const PDF_QUEUE_NAME = 'pdf-processing';

export const PDF_JOB_OPTIONS = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  timeout: 5 * 60 * 1000, // 5 minutes
  removeOnComplete: {
    age: 24 * 60 * 60, // 24 hours in seconds
    count: 1000,
  },
  removeOnFail: {
    age: 7 * 24 * 60 * 60, // 7 days in seconds
  },
};
