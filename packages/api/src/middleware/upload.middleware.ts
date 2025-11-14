import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env';
import { ImportacaoModel } from '../models/importacao.model';
import type { UsuarioId } from '../models/types/branded-ids';
import { calculateFileHash } from '../utils/hash.utils';

const MAX_FILE_SIZE = env.MAX_UPLOAD_SIZE;
const MAX_JSON_DEPTH = 10;

export type UploadRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

function validateJsonDepth(obj: unknown, currentDepth = 0): boolean {
  if (currentDepth > MAX_JSON_DEPTH) {
    return false;
  }

  if (typeof obj !== 'object' || obj === null) {
    return true;
  }

  if (Array.isArray(obj)) {
    return obj.every((item) => validateJsonDepth(item, currentDepth + 1));
  }

  return Object.values(obj).every((value) => validateJsonDepth(value, currentDepth + 1));
}

export async function validateUploadMiddleware(
  request: UploadRequest,
  reply: FastifyReply
): Promise<void> {
  if (!request.user?.userId) {
    return reply.status(401).send({
      error: 'Usuário não autenticado',
    });
  }

  const parts = request.parts();
  let fileData: Awaited<ReturnType<typeof request.file>> | null = null;
  let cardId: string | undefined;

  for await (const part of parts) {
    if (part.type === 'file') {
      fileData = part;
    } else if (part.type === 'field' && part.fieldname === 'cardId') {
      cardId = part.value as string;
    }
  }

  if (!fileData) {
    return reply.status(400).send({
      error: 'Nenhum arquivo enviado',
    });
  }

  if (!fileData.filename.endsWith('.json')) {
    return reply.status(400).send({
      error: 'Tipo de arquivo inválido. Apenas .json é permitido',
    });
  }

  const buffer = await fileData.toBuffer();

  if (buffer.length > MAX_FILE_SIZE) {
    return reply.status(413).send({
      error: `Arquivo muito grande. Tamanho máximo: ${MAX_FILE_SIZE / 1024 / 1024}MB`,
    });
  }

  let jsonData: unknown;
  try {
    jsonData = JSON.parse(buffer.toString('utf-8'));
  } catch (error) {
    return reply.status(400).send({
      error: 'JSON inválido',
      details: error instanceof Error ? error.message : 'Erro ao parsear JSON',
    });
  }

  // Validate JSON depth
  if (!validateJsonDepth(jsonData)) {
    return reply.status(400).send({
      error: `JSON excede profundidade máxima permitida (${MAX_JSON_DEPTH} níveis)`,
    });
  }

  // Check for prohibited properties (prototype pollution protection)
  const jsonString = JSON.stringify(jsonData);
  if (
    jsonString.includes('__proto__') ||
    jsonString.includes('constructor') ||
    jsonString.includes('prototype')
  ) {
    return reply.status(400).send({
      error: 'JSON contém propriedades proibidas',
    });
  }

  // Calculate file hash and check for duplicates
  const fileHash = calculateFileHash(buffer);
  const usuarioId = request.user.userId as unknown as UsuarioId;

  const existingImport = await ImportacaoModel.findOne({
    usuarioId,
    arquivoHash: fileHash,
    status: 'concluido',
  }).lean();

  if (existingImport) {
    return reply.status(409).send({
      error: 'Este arquivo já foi importado anteriormente',
      details: {
        arquivoNome: existingImport.arquivoNome,
        dataImportacao: existingImport.createdAt,
        importacaoId: existingImport._id.toString(),
      },
    });
  }

  // Store parsed data, filename, file hash, and optional cardId in request for route handlers
  (
    request as UploadRequest & {
      uploadData: unknown;
      uploadFilename: string;
      fileHash: string;
      cardId?: string;
    }
  ).uploadData = jsonData;
  (
    request as UploadRequest & {
      uploadData: unknown;
      uploadFilename: string;
      fileHash: string;
      cardId?: string;
    }
  ).uploadFilename = fileData.filename;
  (
    request as UploadRequest & {
      uploadData: unknown;
      uploadFilename: string;
      fileHash: string;
      cardId?: string;
    }
  ).fileHash = fileHash;
  if (cardId) {
    (
      request as UploadRequest & {
        uploadData: unknown;
        uploadFilename: string;
        fileHash: string;
        cardId?: string;
      }
    ).cardId = cardId;
  }
}

// Type guard for upload request
export function isUploadRequest(request: FastifyRequest): request is UploadRequest & {
  uploadData: unknown;
  uploadFilename: string;
  fileHash: string;
  cardId?: string;
} {
  return 'uploadData' in request && 'uploadFilename' in request && 'fileHash' in request;
}
