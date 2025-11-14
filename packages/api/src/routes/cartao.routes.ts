import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { CartaoId, UsuarioId } from '../models/types/branded-ids';
import {
  type CartaoFilters,
  type CreateCartaoDTO,
  calcularFatura,
  calcularLimiteDisponivelCartao,
  calcularPercentualUsoLimite,
  createCartao,
  deleteCartao,
  getCartaoById,
  getCartoesByUsuario,
  getConsumoMensalByUsuario,
  type UpdateCartaoDTO,
  updateCartao,
  verificarAlertaLimiteCartao,
} from '../services/cartao.service';

type CreateCartaoBody = {
  nome: string;
  tipo: 'credito' | 'debito' | 'credito_debito';
  bandeira: 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard' | 'outro';
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
};

type UpdateCartaoBody = Partial<CreateCartaoBody> & {
  ativo?: boolean;
};

type ListCartoesQuery = {
  ativo?: string;
  tipo?: 'credito' | 'debito' | 'credito_debito';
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

const handleCreateCartao = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateCartaoBody;

  const data: CreateCartaoDTO = {
    ...body,
    usuarioId,
  };

  try {
    const cartao = await createCartao(data);

    reply.status(201).send({
      success: true,
      message: 'Cartão criado com sucesso',
      data: cartao,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao criar cartão',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListCartoes = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListCartoesQuery;

  const filters: CartaoFilters = {};

  if (query.ativo !== undefined) {
    filters.ativo = query.ativo === 'true';
  }

  if (query.tipo) {
    filters.tipo = query.tipo;
  }

  try {
    const cartoes = await getCartoesByUsuario(usuarioId, filters);

    reply.status(200).send({
      success: true,
      data: cartoes,
      total: cartoes.length,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar cartões',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetCartao = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };

  try {
    const cartao = await getCartaoById(new Types.ObjectId(id) as CartaoId);

    if (!cartao) {
      reply.status(404).send({ error: 'Cartão não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      data: cartao,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar cartão',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateCartao = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };
  const body = request.body as UpdateCartaoBody;

  const data: UpdateCartaoDTO = body;

  try {
    const cartao = await updateCartao(new Types.ObjectId(id) as CartaoId, data);

    if (!cartao) {
      reply.status(404).send({ error: 'Cartão não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Cartão atualizado com sucesso',
      data: cartao,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar cartão',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteCartao = async (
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
    const deleted = await deleteCartao(new Types.ObjectId(id) as CartaoId, usuarioId);

    if (!deleted) {
      reply.status(404).send({ error: 'Cartão não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Cartão deletado com sucesso',
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('transações associadas')) {
      reply.status(400).send({
        error: error.message,
      });
      return;
    }

    reply.status(500).send({
      error: 'Erro ao deletar cartão',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetFaturaCartao = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const { id } = request.params as { id: string };

  try {
    const cartaoId = new Types.ObjectId(id) as CartaoId;
    const faturaAtual = await calcularFatura(cartaoId);
    const limiteDisponivel = await calcularLimiteDisponivelCartao(cartaoId);
    const percentualUso = await calcularPercentualUsoLimite(cartaoId);
    const alertaLimite = await verificarAlertaLimiteCartao(cartaoId);

    reply.status(200).send({
      success: true,
      data: {
        faturaAtual,
        limiteDisponivel,
        percentualUso,
        alertaLimite,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar fatura do cartão',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

type ConsumoMensalQuery = {
  mes: string;
  includeTransacoes?: string;
};

const handleGetConsumoMensal = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ConsumoMensalQuery;

  if (!query.mes) {
    reply.status(400).send({ error: 'Parâmetro mes é obrigatório (formato: YYYY-MM)' });
    return;
  }

  const mesRegex = /^\d{4}-\d{2}$/;
  if (!mesRegex.test(query.mes)) {
    reply.status(400).send({ error: 'Formato de mês inválido. Use YYYY-MM' });
    return;
  }

  const includeTransacoes = query.includeTransacoes === 'true';

  try {
    const data = await getConsumoMensalByUsuario(usuarioId, query.mes, includeTransacoes);

    reply.status(200).send({
      success: true,
      data,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar consumo mensal',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const cartaoRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.post('/cartoes', { preHandler: authMiddleware }, handleCreateCartao);
  fastify.get('/cartoes', { preHandler: authMiddleware }, handleListCartoes);
  fastify.get('/cartoes/consumo-mensal', { preHandler: authMiddleware }, handleGetConsumoMensal);
  fastify.get('/cartoes/:id', { preHandler: authMiddleware }, handleGetCartao);
  fastify.get('/cartoes/:id/fatura', { preHandler: authMiddleware }, handleGetFaturaCartao);
  fastify.put('/cartoes/:id', { preHandler: authMiddleware }, handleUpdateCartao);
  fastify.delete('/cartoes/:id', { preHandler: authMiddleware }, handleDeleteCartao);
};
