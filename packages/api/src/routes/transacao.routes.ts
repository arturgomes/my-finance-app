import type { MeioPagamento, StatusTransacao, TipoTransacao } from '@my-billings/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type {
  CartaoId,
  CategoriaId,
  ContaId,
  ParcelaId,
  TransacaoId,
  UsuarioId,
} from '../models/types/branded-ids';
import {
  type CreateParcelaData,
  cancelarTransacao,
  createTransacao,
  createTransacaoWithParcelas,
  deleteAllParcelas,
  deleteTransacao,
  efetivarTransacao,
  findParcelasByTransacao,
  findTransacaoById,
  listTransacoes,
  pagarParcela,
  searchTransacoes,
  updateTransacao,
} from '../repositories/transacao.repository';
import {
  type CreateTransacaoInput,
  calculateParcelas,
  generateRecorrencias,
  getStatusInicial,
  validateTransacao,
} from '../services/transacao.service';

type CreateTransacaoBody = {
  descricao: string;
  valor: number;
  data: string;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: string;
  contaId?: string;
  cartaoId?: string;
  contaDestinoId?: string;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  mesesRecorrencia?: number;
  tags?: string[];
  observacoes?: string;
};

type UpdateTransacaoBody = Partial<CreateTransacaoBody>;

type ListTransacoesQuery = {
  tipo?: TipoTransacao;
  meioPagamento?: MeioPagamento;
  status?: StatusTransacao;
  categoriaId?: string;
  contaId?: string;
  cartaoId?: string;
  dataInicio?: string;
  dataFim?: string;
  page?: string;
  limit?: string;
};

type SearchQuery = {
  q: string;
};

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

function getUserId(request: AuthenticatedRequest): UsuarioId | null {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
}

async function handleCreateTransacao(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateTransacaoBody;

  const input: CreateTransacaoInput = {
    descricao: body.descricao,
    valor: body.valor,
    data: new Date(body.data),
    tipo: body.tipo,
    meioPagamento: body.meioPagamento,
    categoriaId: new Types.ObjectId(body.categoriaId) as CategoriaId,
    contaId: body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined,
    cartaoId: body.cartaoId ? (new Types.ObjectId(body.cartaoId) as CartaoId) : undefined,
    contaDestinoId: body.contaDestinoId
      ? (new Types.ObjectId(body.contaDestinoId) as ContaId)
      : undefined,
    usuarioId,
    recorrente: body.recorrente,
    parcelada: body.parcelada,
    numeroParcelas: body.numeroParcelas,
    tags: body.tags,
    observacoes: body.observacoes,
  };

  const validationResult = validateTransacao(input);

  if (!validationResult.valid) {
    reply.status(400).send({
      error: 'Dados inválidos',
      validationErrors: validationResult.errors,
    });
    return;
  }

  try {
    const status = getStatusInicial(body.meioPagamento);

    if (body.recorrente && body.mesesRecorrencia) {
      const recorrencias = generateRecorrencias(input, body.mesesRecorrencia);

      const transacaoIds = await Promise.all(
        recorrencias.map((rec) =>
          createTransacao({
            ...rec,
            status,
            recorrente: true,
            parcelada: false,
            tags: body.tags || [],
            observacoes: body.observacoes,
          })
        )
      );

      reply.status(201).send({
        success: true,
        message: 'Recorrências criadas com sucesso',
        data: {
          transacaoIds,
          quantidade: transacaoIds.length,
        },
      });
      return;
    }

    if (body.parcelada && body.numeroParcelas) {
      const transacaoId = new Types.ObjectId() as TransacaoId;
      const parcelas = calculateParcelas(
        transacaoId,
        body.valor,
        body.numeroParcelas,
        new Date(body.data)
      );

      const transacaoData = {
        ...input,
        status,
        parcelada: true,
        numeroParcelas: body.numeroParcelas,
        parcelaAtual: 1,
        tags: body.tags || [],
      };

      const parcelasData: CreateParcelaData[] = parcelas.map((p) => ({
        numero: p.numero,
        valor: p.valor,
        dataVencimento: p.dataVencimento,
        transacaoId,
      }));

      const createdId = await createTransacaoWithParcelas(transacaoData, parcelasData);

      reply.status(201).send({
        success: true,
        message: 'Transação parcelada criada com sucesso',
        data: {
          transacaoId: createdId,
          numeroParcelas: body.numeroParcelas,
        },
      });
      return;
    }

    const transacaoId = await createTransacao({
      ...input,
      status,
      tags: body.tags || [],
    });

    reply.status(201).send({
      success: true,
      message: 'Transação criada com sucesso',
      data: {
        transacaoId,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao criar transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleListTransacoes(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListTransacoesQuery;

  const filters = {
    usuarioId,
    tipo: query.tipo,
    meioPagamento: query.meioPagamento,
    status: query.status,
    categoriaId: query.categoriaId
      ? (new Types.ObjectId(query.categoriaId) as CategoriaId)
      : undefined,
    contaId: query.contaId ? (new Types.ObjectId(query.contaId) as ContaId) : undefined,
    cartaoId: query.cartaoId ? (new Types.ObjectId(query.cartaoId) as CartaoId) : undefined,
    dataInicio: query.dataInicio ? new Date(query.dataInicio) : undefined,
    dataFim: query.dataFim ? new Date(query.dataFim) : undefined,
    page: query.page ? Number.parseInt(query.page, 10) : undefined,
    limit: query.limit ? Number.parseInt(query.limit, 10) : undefined,
  };

  try {
    const result = await listTransacoes(filters);

    reply.status(200).send({
      success: true,
      data: result.data.map((t) => {
        if (t && typeof (t as { toJSON?: () => unknown }).toJSON === 'function') {
          return (t as { toJSON: () => unknown }).toJSON();
        }
        return t;
      }),
      total: result.total,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        hasNextPage: result.hasNextPage,
        hasPreviousPage: result.hasPreviousPage,
      },
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar transações',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleGetTransacao(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };

  try {
    const transacao = await findTransacaoById(new Types.ObjectId(id) as TransacaoId);

    if (!transacao) {
      reply.status(404).send({ error: 'Transação não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      data: transacao.toJSON(),
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleUpdateTransacao(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const body = request.body as UpdateTransacaoBody;

  try {
    const updates = {
      descricao: body.descricao,
      valor: body.valor,
      data: body.data ? new Date(body.data) : undefined,
      categoriaId: body.categoriaId
        ? (new Types.ObjectId(body.categoriaId) as CategoriaId)
        : undefined,
      tags: body.tags,
      observacoes: body.observacoes,
    };

    const updated = await updateTransacao(new Types.ObjectId(id) as TransacaoId, updates);

    if (!updated) {
      reply.status(404).send({ error: 'Transação não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Transação atualizada com sucesso',
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleDeleteTransacao(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const { deleteAll } = request.query as { deleteAll?: string };

  try {
    const transacaoId = new Types.ObjectId(id) as TransacaoId;

    if (deleteAll === 'true') {
      const deleted = await deleteAllParcelas(transacaoId);
      reply.status(200).send({
        success: true,
        message: 'Transações parceladas deletadas com sucesso',
        data: { deletedCount: deleted },
      });
      return;
    }

    const deleted = await deleteTransacao(transacaoId);

    if (!deleted) {
      reply.status(404).send({ error: 'Transação não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Transação deletada com sucesso',
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao deletar transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleSearchTransacoes(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { q } = request.query as SearchQuery;

  if (!q || q.trim().length < 2) {
    reply.status(400).send({ error: 'Query deve ter pelo menos 2 caracteres' });
    return;
  }

  try {
    const transacoes = await searchTransacoes(usuarioId, q);

    reply.status(200).send({
      success: true,
      data: transacoes.map((t) => t.toJSON()),
      total: transacoes.length,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar transações',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleEfetivarTransacao(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };

  try {
    const efetivada = await efetivarTransacao(new Types.ObjectId(id) as TransacaoId);

    if (!efetivada) {
      reply.status(404).send({ error: 'Transação não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Transação efetivada com sucesso',
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao efetivar transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleCancelarTransacao(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };

  try {
    const cancelada = await cancelarTransacao(new Types.ObjectId(id) as TransacaoId);

    if (!cancelada) {
      reply.status(404).send({ error: 'Transação não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Transação cancelada com sucesso',
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao cancelar transação',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handleGetParcelas(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };

  try {
    const parcelas = await findParcelasByTransacao(new Types.ObjectId(id) as TransacaoId);

    reply.status(200).send({
      success: true,
      data: parcelas,
      total: parcelas.length,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar parcelas',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

async function handlePagarParcela(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const { parcelaId } = request.params as { parcelaId: string };

  try {
    const paga = await pagarParcela(new Types.ObjectId(parcelaId) as unknown as ParcelaId);

    if (!paga) {
      reply.status(404).send({ error: 'Parcela não encontrada' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Parcela paga com sucesso',
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao pagar parcela',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

export async function transacaoRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post('/transacoes', { preHandler: authMiddleware }, handleCreateTransacao);
  fastify.get('/transacoes', { preHandler: authMiddleware }, handleListTransacoes);
  fastify.get('/transacoes/search', { preHandler: authMiddleware }, handleSearchTransacoes);
  fastify.get('/transacoes/:id', { preHandler: authMiddleware }, handleGetTransacao);
  fastify.put('/transacoes/:id', { preHandler: authMiddleware }, handleUpdateTransacao);
  fastify.delete('/transacoes/:id', { preHandler: authMiddleware }, handleDeleteTransacao);
  fastify.post('/transacoes/:id/efetivar', { preHandler: authMiddleware }, handleEfetivarTransacao);
  fastify.post('/transacoes/:id/cancelar', { preHandler: authMiddleware }, handleCancelarTransacao);
  fastify.get('/transacoes/:id/parcelas', { preHandler: authMiddleware }, handleGetParcelas);
  fastify.post('/parcelas/:parcelaId/pagar', { preHandler: authMiddleware }, handlePagarParcela);
}
