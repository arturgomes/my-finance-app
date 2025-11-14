import type { TipoCorrespondencia } from '@my-billings/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { RegraCategorizacaoId, UsuarioId } from '../models/types/branded-ids';
import {
  createRule,
  deleteRule,
  getRuleById,
  getRulesByUser,
  updateRule,
} from '../services/regras-categorizacao.service';

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

type CreateRuleBody = {
  padrao: string;
  categoriaId: string;
  prioridade?: number;
  tipoCorrespondencia?: TipoCorrespondencia;
  observacoes?: string;
};

type UpdateRuleBody = Partial<CreateRuleBody> & {
  ativo?: boolean;
};

type ListRulesQuery = {
  ativo?: string;
  categoriaId?: string;
};

function getUserId(request: AuthenticatedRequest): UsuarioId | null {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
}

async function handleCreateRule(request: AuthenticatedRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const body = request.body as CreateRuleBody;

  if (!body.padrao || body.padrao.trim().length < 2) {
    return reply.status(400).send({
      error: 'Padrão deve ter pelo menos 2 caracteres',
    });
  }

  if (!body.categoriaId) {
    return reply.status(400).send({
      error: 'Categoria é obrigatória',
    });
  }

  try {
    const ruleId = await createRule(
      {
        padrao: body.padrao.trim(),
        categoriaId: body.categoriaId,
        prioridade: body.prioridade ?? 0,
        tipoCorrespondencia: body.tipoCorrespondencia ?? 'contém',
        observacoes: body.observacoes,
      },
      usuarioId
    );

    return reply.status(201).send({
      success: true,
      message: 'Regra criada com sucesso',
      data: { id: ruleId.toString() },
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao criar regra');

    if (error instanceof Error) {
      if (error.message.includes('Limite de')) {
        return reply.status(400).send({ error: error.message });
      }
      if (error.message.includes('já existe')) {
        return reply.status(400).send({ error: error.message });
      }
      if (error.message.includes('regex')) {
        return reply.status(400).send({ error: error.message });
      }
      if (error.message.includes('Categoria')) {
        return reply.status(400).send({ error: error.message });
      }
    }

    return reply.status(500).send({
      error: 'Erro ao criar regra',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleListRules(request: AuthenticatedRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const query = request.query as ListRulesQuery;

  const filters = {
    ativo: query.ativo === 'true' ? true : query.ativo === 'false' ? false : undefined,
    categoriaId: query.categoriaId,
  };

  try {
    const rules = await getRulesByUser(usuarioId, filters);

    return reply.status(200).send({
      success: true,
      data: rules,
      total: rules.length,
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao listar regras');
    return reply.status(500).send({
      error: 'Erro ao listar regras',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleGetRule(request: AuthenticatedRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const { id } = request.params as { id: string };

  try {
    const rule = await getRuleById(new Types.ObjectId(id) as RegraCategorizacaoId, usuarioId);

    if (!rule) {
      return reply.status(404).send({ error: 'Regra não encontrada' });
    }

    return reply.status(200).send({
      success: true,
      data: rule,
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao buscar regra');
    return reply.status(500).send({
      error: 'Erro ao buscar regra',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleUpdateRule(request: AuthenticatedRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const { id } = request.params as { id: string };
  const body = request.body as UpdateRuleBody;

  try {
    const updates = {
      padrao: body.padrao?.trim(),
      categoriaId: body.categoriaId,
      prioridade: body.prioridade,
      tipoCorrespondencia: body.tipoCorrespondencia,
      ativo: body.ativo,
      observacoes: body.observacoes,
    };

    await updateRule(new Types.ObjectId(id) as RegraCategorizacaoId, updates, usuarioId);

    return reply.status(200).send({
      success: true,
      message: 'Regra atualizada com sucesso',
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao atualizar regra');

    if (error instanceof Error) {
      if (error.message.includes('regex')) {
        return reply.status(400).send({ error: error.message });
      }
      if (error.message.includes('Categoria')) {
        return reply.status(400).send({ error: error.message });
      }
    }

    return reply.status(500).send({
      error: 'Erro ao atualizar regra',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleDeleteRule(request: AuthenticatedRequest, reply: FastifyReply): Promise<void> {
  const usuarioId = getUserId(request);
  if (!usuarioId) {
    return reply.status(401).send({ error: 'Usuário não autenticado' });
  }

  const { id } = request.params as { id: string };

  try {
    await deleteRule(new Types.ObjectId(id) as RegraCategorizacaoId, usuarioId);

    return reply.status(200).send({
      success: true,
      message: 'Regra deletada com sucesso',
    });
  } catch (error) {
    request.log.error({ err: error }, 'Erro ao deletar regra');
    return reply.status(500).send({
      error: 'Erro ao deletar regra',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

export async function regraCategorizacaoRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post('/regras-categorizacao', { preHandler: authMiddleware }, handleCreateRule);
  fastify.get('/regras-categorizacao', { preHandler: authMiddleware }, handleListRules);
  fastify.get('/regras-categorizacao/:id', { preHandler: authMiddleware }, handleGetRule);
  fastify.put('/regras-categorizacao/:id', { preHandler: authMiddleware }, handleUpdateRule);
  fastify.delete('/regras-categorizacao/:id', { preHandler: authMiddleware }, handleDeleteRule);
}
