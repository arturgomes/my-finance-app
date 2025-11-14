import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { ContaId, UsuarioId } from '../models/types/branded-ids';
import {
  type ContaFilters,
  type CreateContaDTO,
  calcularSaldoConsolidado,
  createConta,
  deleteConta,
  getContaById,
  getContasByUsuario,
  type UpdateContaDTO,
  updateConta,
} from '../services/conta.service';

type CreateContaBody = {
  nome: string;
  tipo: 'corrente' | 'poupanca' | 'investimento' | 'dinheiro' | 'outro';
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  saldoInicial: number;
};

type UpdateContaBody = Partial<Omit<CreateContaBody, 'saldoInicial'>> & {
  ativo?: boolean;
};

type ListContasQuery = {
  ativo?: string;
  tipo?: 'corrente' | 'poupanca' | 'investimento' | 'dinheiro' | 'outro';
};

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

const getUserId = (request: AuthenticatedRequest): UsuarioId | null => {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
};

const handleCreateConta = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateContaBody;

  const data: CreateContaDTO = {
    ...body,
    usuarioId,
  };

  try {
    const conta = await createConta(data);

    reply.status(201).send({
      success: true,
      message: 'Conta criada com sucesso',
      data: conta,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao criar conta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListContas = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListContasQuery;

  const filters: ContaFilters = {};

  if (query.ativo !== undefined) {
    filters.ativo = query.ativo === 'true';
  }

  if (query.tipo) {
    filters.tipo = query.tipo;
  }

  try {
    const contas = await getContasByUsuario(usuarioId, filters);

    reply.status(200).send({
      success: true,
      data: contas,
      total: contas.length,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar contas',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetConta = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };

  try {
    const conta = await getContaById(new Types.ObjectId(id) as ContaId);

    if (!conta) {
      reply.status(404).send({ error: 'Conta não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      data: conta,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar conta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateConta = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };
  const body = request.body as UpdateContaBody;

  const data: UpdateContaDTO = body;

  try {
    const conta = await updateConta(new Types.ObjectId(id) as ContaId, data);

    if (!conta) {
      reply.status(404).send({ error: 'Conta não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Conta atualizada com sucesso',
      data: conta,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar conta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteConta = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const deleted = await deleteConta(new Types.ObjectId(id) as ContaId, usuarioId);

    if (!deleted) {
      reply.status(404).send({ error: 'Conta não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Conta deletada com sucesso',
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('transações associadas')) {
      reply.status(400).send({
        error: error.message,
      });
      return;
    }

    reply.status(500).send({
      error: 'Erro ao deletar conta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetSaldoConsolidado = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const saldoTotal = await calcularSaldoConsolidado(usuarioId);

    reply.status(200).send({
      success: true,
      data: { saldoTotal },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao calcular saldo consolidado',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const contaRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.post('/contas', { preHandler: authMiddleware }, handleCreateConta);
  fastify.get('/contas', { preHandler: authMiddleware }, handleListContas);
  fastify.get(
    '/contas/saldo/consolidado',
    { preHandler: authMiddleware },
    handleGetSaldoConsolidado
  );
  fastify.get('/contas/:id', { preHandler: authMiddleware }, handleGetConta);
  fastify.put('/contas/:id', { preHandler: authMiddleware }, handleUpdateConta);
  fastify.delete('/contas/:id', { preHandler: authMiddleware }, handleDeleteConta);
};
