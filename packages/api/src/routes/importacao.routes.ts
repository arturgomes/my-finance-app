import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import { uploadRateLimiter } from '../middleware/rate-limit.middleware';
import {
  isUploadRequest,
  type UploadRequest,
  validateUploadMiddleware,
} from '../middleware/upload.middleware';
import { ImportacaoModel } from '../models/importacao.model';
import type { ImportacaoId, UsuarioId } from '../models/types/branded-ids';
import {
  validateBankStatementImport,
  validateBoletoImport,
  validateCreditCardImport,
} from '../services/import.validation';
import {
  processBankStatementImport,
  processBoletoImport,
  processCreditCardImport,
} from '../services/importacao.service';

function getUserId(request: UploadRequest): UsuarioId | null {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
}

async function handleUploadCreditCard(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!isUploadRequest(request)) {
    return reply.status(400).send({ error: 'Dados de upload inválidos' });
  }

  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const data = request.uploadData;
  const filename = request.uploadFilename;
  const fileHash = request.fileHash;
  const cardId = request.cardId;

  const validation = validateCreditCardImport(data);
  if (!validation.valid) {
    return reply.status(400).send({
      error: 'Dados inválidos',
      validationErrors: validation.errors,
    });
  }

  try {
    const result = await processCreditCardImport(
      validation.data!,
      filename,
      fileHash,
      usuarioId,
      cardId
    );

    return reply.status(200).send({
      success: result.success,
      message: result.message,
      data: {
        importacaoId: result.importacaoId,
      },
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao processar importação de cartão');
    return reply.status(500).send({
      error: 'Erro ao processar importação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleUploadBankStatement(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  if (!isUploadRequest(request)) {
    return reply.status(400).send({ error: 'Dados de upload inválidos' });
  }

  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const data = request.uploadData;
  const filename = request.uploadFilename;
  const fileHash = request.fileHash;

  const validation = validateBankStatementImport(data);
  if (!validation.valid) {
    return reply.status(400).send({
      error: 'Dados inválidos',
      validationErrors: validation.errors,
    });
  }

  try {
    const result = await processBankStatementImport(
      validation.data!,
      filename,
      fileHash,
      usuarioId
    );

    return reply.status(200).send({
      success: result.success,
      message: result.message,
      data: {
        importacaoId: result.importacaoId,
      },
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao processar importação de extrato');
    return reply.status(500).send({
      error: 'Erro ao processar importação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleUploadBoleto(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!isUploadRequest(request)) {
    return reply.status(400).send({ error: 'Dados de upload inválidos' });
  }

  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const data = request.uploadData;
  const filename = request.uploadFilename;
  const fileHash = request.fileHash;

  const validation = validateBoletoImport(data);
  if (!validation.valid) {
    return reply.status(400).send({
      error: 'Dados inválidos',
      validationErrors: validation.errors,
    });
  }

  try {
    const result = await processBoletoImport(validation.data!, filename, fileHash, usuarioId);

    return reply.status(200).send({
      success: result.success,
      message: result.message,
      data: {
        importacaoId: result.importacaoId,
      },
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao processar importação de boletos');
    return reply.status(500).send({
      error: 'Erro ao processar importação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleListImports(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request as UploadRequest);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const {
    tipo,
    status,
    limit = 50,
    offset = 0,
  } = request.query as {
    tipo?: string;
    status?: string;
    limit?: number;
    offset?: number;
  };

  try {
    const filter: Record<string, unknown> = { usuarioId };
    if (tipo) {
      filter.tipo = tipo;
    }
    if (status) {
      filter.status = status;
    }

    const importacoes = await ImportacaoModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(Number(offset))
      .lean();

    const total = await ImportacaoModel.countDocuments(filter);

    // Map MongoDB documents to API response format
    const mappedData = importacoes.map((imp) => ({
      id: imp._id.toString(),
      usuarioId: imp.usuarioId.toString(),
      tipo: imp.tipo,
      status: imp.status,
      arquivoNome: imp.arquivoNome,
      totalRegistros: imp.totalRegistros,
      registrosImportados: imp.registrosImportados,
      registrosDuplicados: imp.registrosDuplicados,
      registrosErro: imp.registrosErro,
      erros: imp.erros,
      resumo: imp.resumo,
      createdAt: imp.createdAt.toISOString(),
      updatedAt: imp.updatedAt.toISOString(),
    }));

    return reply.status(200).send({
      success: true,
      data: mappedData,
      total,
      limit: Number(limit),
      offset: Number(offset),
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao listar importações');
    return reply.status(500).send({
      error: 'Erro ao listar importações',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleGetImport(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request as UploadRequest);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const { id } = request.params as { id: string };

  try {
    const importacao = await ImportacaoModel.findOne({
      _id: new Types.ObjectId(id) as ImportacaoId,
      usuarioId,
    }).lean();

    if (!importacao) {
      return reply.status(404).send({ error: 'Importação não encontrada' });
    }

    // Map MongoDB document to API response format
    const mappedData = {
      id: importacao._id.toString(),
      usuarioId: importacao.usuarioId.toString(),
      tipo: importacao.tipo,
      status: importacao.status,
      arquivoNome: importacao.arquivoNome,
      totalRegistros: importacao.totalRegistros,
      registrosImportados: importacao.registrosImportados,
      registrosDuplicados: importacao.registrosDuplicados,
      registrosErro: importacao.registrosErro,
      erros: importacao.erros,
      resumo: importacao.resumo,
      createdAt: importacao.createdAt.toISOString(),
      updatedAt: importacao.updatedAt.toISOString(),
    };

    return reply.status(200).send({
      success: true,
      data: mappedData,
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao buscar importação');
    return reply.status(500).send({
      error: 'Erro ao buscar importação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

export async function importacaoRoutes(fastify: FastifyInstance): Promise<void> {
  // Upload endpoints
  fastify.post(
    '/upload/cartao',
    {
      preHandler: [authMiddleware, uploadRateLimiter, validateUploadMiddleware],
    },
    handleUploadCreditCard
  );

  fastify.post(
    '/upload/extrato',
    {
      preHandler: [authMiddleware, uploadRateLimiter, validateUploadMiddleware],
    },
    handleUploadBankStatement
  );

  fastify.post(
    '/upload/boleto',
    {
      preHandler: [authMiddleware, uploadRateLimiter, validateUploadMiddleware],
    },
    handleUploadBoleto
  );

  // Import history endpoints (no rate limit)
  fastify.get('/importacoes', { preHandler: authMiddleware }, handleListImports);
  fastify.get('/importacoes/:id', { preHandler: authMiddleware }, handleGetImport);
}
