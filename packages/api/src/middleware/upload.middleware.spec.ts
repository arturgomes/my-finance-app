import type { MultipartFile } from '@fastify/multipart';
import * as fc from 'fast-check';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ImportacaoModel } from '../models/importacao.model';
import { calculateFileHash } from '../utils/hash.utils';
import { validateUploadMiddleware } from './upload.middleware';

// Test constants (parameterized, no magic numbers)
const MAX_FILE_SIZE = 10485760; // 10MB
const MAX_JSON_DEPTH = 10;
const VALID_USER_ID = 'user-id-123';
const VALID_EMAIL = 'test@example.com';
const VALID_FILENAME = 'data.json';
const VALID_JSON_CONTENT = { key: 'value' };

// Mock ImportacaoModel
vi.mock('../models/importacao.model', () => ({
  ImportacaoModel: {
    findOne: vi.fn(() => ({
      lean: vi.fn(),
    })),
  },
}));

// Type for async generator parts
type PartGenerator = AsyncGenerator<
  MultipartFile | { type: 'field'; fieldname: string; value: string }
>;

// Mock factories
interface MockRequestOptions {
  user?: { userId: string; email: string };
  parts?: PartGenerator;
}

function createMockRequest(options: MockRequestOptions = {}): FastifyRequest {
  const defaultParts = async function* (): PartGenerator {
    // Default: no parts
  };

  return {
    user: options.user,
    parts: () => options.parts || defaultParts,
  } as unknown as FastifyRequest;
}

function createMockReply(): {
  mock: FastifyReply;
  statusFn: ReturnType<typeof vi.fn>;
  sendFn: ReturnType<typeof vi.fn>;
} {
  const sendFn = vi.fn();
  const statusFn = vi.fn(() => ({ send: sendFn }));

  return {
    mock: {
      status: statusFn,
    } as unknown as FastifyReply,
    statusFn,
    sendFn,
  };
}

async function* createFilePartGenerator(
  filename: string,
  content: Buffer,
  cardId?: string
): PartGenerator {
  if (cardId) {
    yield {
      type: 'field' as const,
      fieldname: 'cardId',
      value: cardId,
    };
  }

  yield {
    type: 'file' as const,
    filename,
    toBuffer: async () => content,
  } as unknown as MultipartFile;
}

// Helper to create nested objects of specific depth
// Note: depth represents the number of nesting levels beyond the root
function createNestedObject(depth: number): unknown {
  if (depth === 0) {
    return { value: 'leaf' };
  }
  return { nested: createNestedObject(depth - 1) };
}

// Helper to create nested arrays of specific depth
// Note: depth represents the number of nesting levels beyond the root
function createNestedArray(depth: number): unknown {
  if (depth === 0) {
    return [];
  }
  return [createNestedArray(depth - 1)];
}

describe('validateUploadMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Re-apply default mock after clearAllMocks: no existing import found
    vi.mocked(ImportacaoModel.findOne).mockImplementation(
      () =>
        ({
          lean: vi.fn().mockResolvedValue(null),
        }) as never
    );
  });

  describe('Authentication', () => {
    it('should reject requests without user object', async () => {
      const request = createMockRequest({ user: undefined });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(401);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'Usuário não autenticado',
      });
    });

    it('should reject requests with user object but no userId', async () => {
      const request = createMockRequest({ user: { userId: '', email: VALID_EMAIL } });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(401);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'Usuário não autenticado',
      });
    });
  });

  describe('File Validation', () => {
    it('should reject requests with no file part', async () => {
      async function* emptyGenerator(): PartGenerator {
        // No parts yielded
      }

      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: emptyGenerator(),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'Nenhum arquivo enviado',
      });
    });

    it('should reject non-JSON file extensions', async () => {
      const invalidFilename = 'data.txt';
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(invalidFilename, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'Tipo de arquivo inválido. Apenas .json é permitido',
      });
    });

    it('should reject files with invalid JSON content', async () => {
      const invalidJsonContent = Buffer.from('not valid json');
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, invalidJsonContent),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'JSON inválido',
        })
      );
    });

    it('should accept valid JSON files', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      // Should not send error response
      expect(reply.status).not.toHaveBeenCalled();
    });
  });

  describe('File Size Validation', () => {
    it('should reject files exceeding MAX_FILE_SIZE', async () => {
      const oversizedContent = Buffer.alloc(MAX_FILE_SIZE + 1);
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, oversizedContent),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(413);
      expect(sendFn).toHaveBeenCalledWith({
        error: `Arquivo muito grande. Tamanho máximo: ${MAX_FILE_SIZE / 1024 / 1024}MB`,
      });
    });

    it('should accept files at exact MAX_FILE_SIZE', async () => {
      const exactSizeContent = Buffer.from(
        JSON.stringify(VALID_JSON_CONTENT).padEnd(MAX_FILE_SIZE, ' ')
      );
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, exactSizeContent),
      });
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(reply.status).not.toHaveBeenCalledWith(413);
    });

    it('should accept files just under MAX_FILE_SIZE', async () => {
      const justUnderContent = Buffer.from(
        JSON.stringify(VALID_JSON_CONTENT).padEnd(MAX_FILE_SIZE - 1, ' ')
      );
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, justUnderContent),
      });
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(reply.status).not.toHaveBeenCalledWith(413);
    });

    it('should accept empty JSON files (0 bytes edge case)', async () => {
      const emptyJsonContent = Buffer.from('{}');
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, emptyJsonContent),
      });
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(reply.status).not.toHaveBeenCalledWith(413);
    });
  });

  describe('Security - Prototype Pollution Prevention', () => {
    it('should reject JSON with __proto__ property', async () => {
      // Use raw JSON string since JSON.stringify removes __proto__
      const maliciousJsonString = '{"__proto__":{"polluted":true}}';
      const content = Buffer.from(maliciousJsonString);
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'JSON contém propriedades proibidas',
      });
    });

    it('should reject JSON with constructor property', async () => {
      const maliciousJson = { constructor: { polluted: true } };
      const content = Buffer.from(JSON.stringify(maliciousJson));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'JSON contém propriedades proibidas',
      });
    });

    it('should reject JSON with prototype property', async () => {
      const maliciousJson = { prototype: { polluted: true } };
      const content = Buffer.from(JSON.stringify(maliciousJson));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'JSON contém propriedades proibidas',
      });
    });

    it('should reject nested JSON with __proto__ property', async () => {
      // Use raw JSON string since JSON.stringify removes __proto__
      const maliciousJsonString = '{"data":{"nested":{"__proto__":{"polluted":true}}}}';
      const content = Buffer.from(maliciousJsonString);
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'JSON contém propriedades proibidas',
      });
    });
  });

  describe('JSON Depth Validation', () => {
    it('should reject JSON exceeding MAX_JSON_DEPTH', async () => {
      // Create object with 10 levels of nesting (which exceeds the limit)
      const deeplyNestedJson = createNestedObject(10);
      const content = Buffer.from(JSON.stringify(deeplyNestedJson));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: `JSON excede profundidade máxima permitida (${MAX_JSON_DEPTH} níveis)`,
      });
    });

    it('should accept JSON just under MAX_JSON_DEPTH', async () => {
      // Create object with 9 levels of nesting (which is acceptable)
      const nestedJson = createNestedObject(9);
      const content = Buffer.from(JSON.stringify(nestedJson));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(reply.status).not.toHaveBeenCalledWith(400);
    });

    it('should reject deeply nested arrays exceeding MAX_JSON_DEPTH', async () => {
      // Create array with 11 levels of nesting (which exceeds the limit)
      const deeplyNestedArray = createNestedArray(11);
      const content = Buffer.from(JSON.stringify(deeplyNestedArray));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(400);
      expect(sendFn).toHaveBeenCalledWith({
        error: `JSON excede profundidade máxima permitida (${MAX_JSON_DEPTH} níveis)`,
      });
    });
  });

  describe('Duplicate Detection', () => {
    it('should reject duplicate files with same hash', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const existingImportDate = new Date('2024-01-01');
      const existingImportId = 'import-id-123';

      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      vi.mocked(ImportacaoModel.findOne).mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: existingImportId,
          arquivoNome: VALID_FILENAME,
          createdAt: existingImportDate,
        }),
      } as never);

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(409);
      expect(sendFn).toHaveBeenCalledWith({
        error: 'Este arquivo já foi importado anteriormente',
        details: {
          arquivoNome: VALID_FILENAME,
          dataImportacao: existingImportDate,
          importacaoId: existingImportId,
        },
      });
    });

    it('should accept different content with same filename', async () => {
      const content1 = Buffer.from(JSON.stringify({ data: 'first' }));
      const content2 = Buffer.from(JSON.stringify({ data: 'second' }));

      // First upload
      const request1 = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content1),
      });
      const { mock: reply1 } = createMockReply();

      await validateUploadMiddleware(request1, reply1);

      expect(reply1.status).not.toHaveBeenCalledWith(409);

      // Second upload with different content
      const request2 = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content2),
      });
      const { mock: reply2 } = createMockReply();

      await validateUploadMiddleware(request2, reply2);

      expect(reply2.status).not.toHaveBeenCalledWith(409);
    });

    it('should reject same content with different filename', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const filename1 = 'data1.json';
      const filename2 = 'data2.json';
      const existingImportDate = new Date('2024-01-01');
      const existingImportId = 'import-id-456';

      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(filename2, content),
      });
      const { mock: reply, statusFn, sendFn } = createMockReply();

      vi.mocked(ImportacaoModel.findOne).mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: existingImportId,
          arquivoNome: filename1,
          createdAt: existingImportDate,
        }),
      } as never);

      await validateUploadMiddleware(request, reply);

      expect(statusFn).toHaveBeenCalledWith(409);
      expect(sendFn).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Este arquivo já foi importado anteriormente',
        })
      );
    });
  });

  describe('Request Mutation', () => {
    it('should attach uploadData to request on success', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      }) as FastifyRequest & { uploadData: unknown };
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(request.uploadData).toStrictEqual(VALID_JSON_CONTENT);
    });

    it('should attach uploadFilename to request on success', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      }) as FastifyRequest & { uploadFilename: string };
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(request.uploadFilename).toBe(VALID_FILENAME);
    });

    it('should attach fileHash to request on success', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const expectedHash = calculateFileHash(content);
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content),
      }) as FastifyRequest & { fileHash: string };
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(request.fileHash).toBe(expectedHash);
    });

    it('should attach optional cardId to request when provided', async () => {
      const content = Buffer.from(JSON.stringify(VALID_JSON_CONTENT));
      const cardId = 'card-id-789';
      const request = createMockRequest({
        user: { userId: VALID_USER_ID, email: VALID_EMAIL },
        parts: createFilePartGenerator(VALID_FILENAME, content, cardId),
      }) as FastifyRequest & { cardId: string };
      const { mock: reply } = createMockReply();

      await validateUploadMiddleware(request, reply);

      expect(request.cardId).toBe(cardId);
    });
  });

  describe('Property-Based Tests', () => {
    it('should reject all files exceeding MAX_FILE_SIZE', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: MAX_FILE_SIZE + 1, max: MAX_FILE_SIZE * 2 }),
          async (fileSize) => {
            const oversizedContent = Buffer.alloc(fileSize);
            const request = createMockRequest({
              user: { userId: VALID_USER_ID, email: VALID_EMAIL },
              parts: createFilePartGenerator(VALID_FILENAME, oversizedContent),
            });
            const { mock: reply, statusFn } = createMockReply();

            await validateUploadMiddleware(request, reply);

            expect(statusFn).toHaveBeenCalledWith(413);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept all valid files within MAX_FILE_SIZE', async () => {
      await fc.assert(
        fc.asyncProperty(fc.integer({ min: 20, max: 1000 }), async (fileSize) => {
          const validContent = Buffer.from(
            JSON.stringify(VALID_JSON_CONTENT).padEnd(fileSize, ' ')
          );
          const request = createMockRequest({
            user: { userId: VALID_USER_ID, email: VALID_EMAIL },
            parts: createFilePartGenerator(VALID_FILENAME, validContent),
          });
          const { mock: reply, statusFn } = createMockReply();

          await validateUploadMiddleware(request, reply);

          expect(statusFn).not.toHaveBeenCalledWith(413);
        }),
        { numRuns: 50 }
      );
    });

    it('should generate different hashes for different content', () => {
      fc.assert(
        fc.property(
          fc.record({
            key1: fc.string(),
            key2: fc.integer(),
          }),
          fc.record({
            key1: fc.string(),
            key2: fc.integer(),
          }),
          (obj1, obj2) => {
            const hash1 = calculateFileHash(Buffer.from(JSON.stringify(obj1)));
            const hash2 = calculateFileHash(Buffer.from(JSON.stringify(obj2)));

            if (JSON.stringify(obj1) === JSON.stringify(obj2)) {
              expect(hash1).toBe(hash2);
            } else {
              expect(hash1).not.toBe(hash2);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should correctly detect depth violations for nested objects', async () => {
      await fc.assert(
        fc.asyncProperty(fc.integer({ min: 10, max: 15 }), async (depth) => {
          const deeplyNested = createNestedObject(depth);
          const content = Buffer.from(JSON.stringify(deeplyNested));
          const request = createMockRequest({
            user: { userId: VALID_USER_ID, email: VALID_EMAIL },
            parts: createFilePartGenerator(VALID_FILENAME, content),
          });
          const { mock: reply, statusFn } = createMockReply();

          await validateUploadMiddleware(request, reply);

          expect(statusFn).toHaveBeenCalledWith(400);
        }),
        { numRuns: 20 }
      );
    });
  });
});
