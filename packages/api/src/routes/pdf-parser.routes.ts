import { generateImportJSON, parsePdfStatement } from '@my-billings/pdf-parser';
import type { FastifyInstance } from 'fastify';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { uploadRateLimiter } from '../middleware/rate-limit.middleware.js';
import { enqueuePdfJob, getPdfJobStatus } from '../services/pdf-queue.service.js';
import { logger } from '../utils/logger.js';

type QueryParams = {
  bankHint?: string;
  sync?: string;
};

export async function pdfParserRoutes(fastify: FastifyInstance) {
  // POST /parse - Submit PDF for processing (async by default, sync with ?sync=true)
  fastify.post(
    '/parse',
    {
      preHandler: [authMiddleware, uploadRateLimiter],
    },
    async (request, reply) => {
      try {
        let pdfBuffer: Buffer | null = null;
        let password: string | undefined;

        // Process multipart form data
        const parts = (request as any).parts();
        for await (const part of parts) {
          if (part.type === 'file') {
            if (part.mimetype !== 'application/pdf') {
              return reply.code(400).send({
                success: false,
                error: {
                  code: 'INVALID_FILE_TYPE',
                  message: 'Only PDF files are supported',
                },
              });
            }
            pdfBuffer = await part.toBuffer();
          } else if (part.type === 'field') {
            if (part.fieldname === 'password') {
              password = part.value as string;
            }
          }
        }

        if (!pdfBuffer) {
          return reply.code(400).send({
            success: false,
            error: {
              code: 'NO_FILE',
              message: 'No file uploaded',
            },
          });
        }

        const maxSize = 10 * 1024 * 1024;
        if (pdfBuffer.length > maxSize) {
          return reply.code(400).send({
            success: false,
            error: {
              code: 'FILE_TOO_LARGE',
              message: 'File size exceeds 10MB limit',
            },
          });
        }

        const queryParams = request.query as QueryParams;
        const bankHint = queryParams.bankHint as 'nubank' | 'itau' | 'mercadopago' | undefined;
        const syncMode = queryParams.sync === 'true';

        // Backward compatibility: synchronous processing if ?sync=true
        if (syncMode) {
          logger.info('Processing PDF synchronously (sync=true)');

          const parseResult = await parsePdfStatement(pdfBuffer, bankHint, password);

          if (!parseResult.success) {
            return reply.code(400).send({
              success: false,
              error: parseResult.error,
            });
          }

          const importJSON = generateImportJSON(parseResult);

          if (!importJSON) {
            return reply.code(500).send({
              success: false,
              error: {
                code: 'JSON_CONVERSION_FAILED',
                message: 'Failed to convert parsed data to import format',
              },
            });
          }

          return reply.send({
            success: true,
            data: {
              bankDetected: parseResult.data?.bank,
              confidence: parseResult.confidence,
              parsed: importJSON,
              warnings: parseResult.warnings,
            },
            metadata: parseResult.metadata,
          });
        }

        // Default: asynchronous processing via queue
        // Convert Buffer to base64 for Redis serialization
        const jobResponse = await enqueuePdfJob({
          pdfBuffer: pdfBuffer.toString('base64'),
          bankHint,
          password,
          userId: (request as any).user?.id,
        });

        return reply.code(202).send(jobResponse);
      } catch (error) {
        logger.error('PDF parsing error:', error);
        return reply.code(500).send({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: error instanceof Error ? error.message : 'An unexpected error occurred',
          },
        });
      }
    }
  );

  // GET /status/:jobId - Poll job status
  fastify.get(
    '/status/:jobId',
    {
      preHandler: [authMiddleware],
    },
    async (request, reply) => {
      try {
        const { jobId } = request.params as { jobId: string };

        if (!jobId) {
          return reply.code(400).send({
            success: false,
            error: {
              code: 'MISSING_JOB_ID',
              message: 'Job ID is required',
            },
          });
        }

        const status = await getPdfJobStatus(jobId);

        if (!status) {
          return reply.code(404).send({
            success: false,
            error: {
              code: 'JOB_NOT_FOUND',
              message: 'Job not found or expired',
            },
          });
        }

        return reply.send(status);
      } catch (error) {
        logger.error('Error fetching job status:', error);
        return reply.code(500).send({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: error instanceof Error ? error.message : 'Failed to fetch job status',
          },
        });
      }
    }
  );

  fastify.post(
    '/validate',
    {
      preHandler: [authMiddleware],
    },
    async (request, reply) => {
      try {
        const data = request.body as Record<string, unknown>;

        if (!data || !data.cartao || !data.transacoes) {
          return reply.code(400).send({
            valid: false,
            errors: [
              {
                field: 'root',
                message: 'Missing required fields: cartao and transacoes',
              },
            ],
          });
        }

        return reply.send({
          valid: true,
          errors: [],
        });
      } catch (error) {
        return reply.code(500).send({
          valid: false,
          errors: [
            {
              field: 'root',
              message: error instanceof Error ? error.message : 'Validation failed',
            },
          ],
        });
      }
    }
  );
}
