import { Queue } from 'bullmq';
import { env } from '../config/env.js';
import {
  PDF_JOB_OPTIONS,
  PDF_QUEUE_NAME,
  type PdfJobData,
  type PdfJobError,
  type PdfJobResponse,
  type PdfJobResult,
  type PdfJobStatus,
} from '../types/pdf-job.types.js';
import { logger } from '../utils/logger.js';

let pdfQueue: Queue<PdfJobData, PdfJobResult | PdfJobError> | null = null;

const getPdfQueue = (): Queue<PdfJobData, PdfJobResult | PdfJobError> => {
  if (!pdfQueue) {
    const redisUrl = new URL(env.REDIS_URL);

    pdfQueue = new Queue<PdfJobData, PdfJobResult | PdfJobError>(PDF_QUEUE_NAME, {
      connection: {
        host: redisUrl.hostname,
        port: Number(redisUrl.port) || 6379,
        password: redisUrl.password || undefined,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
      },
      defaultJobOptions: PDF_JOB_OPTIONS,
    });

    logger.info('PDF queue initialized');
  }

  return pdfQueue;
};

export const enqueuePdfJob = async (
  jobData: PdfJobData,
  estimatedTime = 30
): Promise<PdfJobResponse> => {
  const queue = getPdfQueue();

  const job = await queue.add('parse-pdf', jobData, {
    jobId: crypto.randomUUID(),
  });

  logger.info(`PDF job ${job.id} enqueued`);

  return {
    jobId: job.id as string,
    statusUrl: `/api/pdf-parser/status/${job.id}`,
    estimatedTime,
  };
};

export const getPdfJobStatus = async (jobId: string): Promise<PdfJobStatus | null> => {
  const queue = getPdfQueue();

  const job = await queue.getJob(jobId);

  if (!job) {
    return null;
  }

  const state = await job.getState();
  const jobState = state === 'active' ? 'processing' : state === 'waiting' ? 'pending' : state;

  const status: PdfJobStatus = {
    jobId: job.id as string,
    state: jobState as PdfJobStatus['state'],
    progress: job.progress as number | undefined,
    createdAt: new Date(job.timestamp).toISOString(),
    attemptsMade: job.attemptsMade,
  };

  if (state === 'completed') {
    status.state = 'completed';
    status.result = job.returnvalue as PdfJobResult;
    status.processedAt = job.finishedOn ? new Date(job.finishedOn).toISOString() : undefined;
  }

  if (state === 'failed') {
    status.state = 'failed';
    const errorResult = job.returnvalue as PdfJobError | undefined;
    status.error = errorResult?.error;
    status.failedReason = job.failedReason;
    status.processedAt = job.finishedOn ? new Date(job.finishedOn).toISOString() : undefined;
  }

  return status;
};

export const closePdfQueue = async (): Promise<void> => {
  if (pdfQueue) {
    await pdfQueue.close();
    pdfQueue = null;
    logger.info('PDF queue closed gracefully');
  }
};
