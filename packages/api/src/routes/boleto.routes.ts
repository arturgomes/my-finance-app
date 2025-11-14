import type { StatusBoleto, TipoBoleto } from '@my-billings/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { BoletoId, CategoriaId, ContaId, UsuarioId } from '../models/types/branded-ids';
import {
  type BoletoFilters,
  type CreateBoletoDTO,
  cancelBoleto,
  createBoleto,
  deleteBoleto,
  getBoletoById,
  getBoletosByUser,
  getUpcomingDueDates,
  markBoletoAsPaid,
  payBoleto,
  type UpdateBoletoDTO,
  updateBoleto,
} from '../services/boleto.service';

type CreateBoletoBody = {
  descricao: string;
  tipo: TipoBoleto;
  valor: number;
  dataVencimento: string;
  dataEmissao: string;
  categoriaId?: string;
  recorrente: boolean;
  diaVencimentoRecorrente?: number;
  fornecedor?: string;
  codigoBarras?: string;
  contaId?: string;
  numeroCliente?: string;
  mesReferencia?: string;
  observacoes?: string;
};

type UpdateBoletoBody = {
  descricao?: string;
  observacoes?: string;
  status?: StatusBoleto;
};

type ListBoletosQuery = {
  status?: StatusBoleto;
  tipo?: TipoBoleto;
  search?: string;
};

type UpcomingDueDatesQuery = {
  days?: string;
};

type PayBoletoBody = {
  dataPagamento?: string;
  contaId?: string;
};

type MarkBoletoAsPaidBody = {
  dataPagamento?: string;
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

const handleCreateBoleto = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateBoletoBody;

  const data: CreateBoletoDTO = {
    ...body,
    dataVencimento: new Date(body.dataVencimento),
    dataEmissao: new Date(body.dataEmissao),
    usuarioId,
    categoriaId: body.categoriaId
      ? (new Types.ObjectId(body.categoriaId) as CategoriaId)
      : undefined,
    contaId: body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined,
  };

  try {
    const boleto = await createBoleto(data);

    reply.status(201).send({
      success: true,
      message: 'Boleto criado com sucesso',
      data: boleto,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao criar boleto',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListBoletos = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListBoletosQuery;
  const filters: BoletoFilters = {};

  if (query.status) {
    filters.status = query.status;
  }

  if (query.tipo) {
    filters.tipo = query.tipo;
  }

  if (query.search) {
    filters.search = query.search;
  }

  try {
    const boletos = await getBoletosByUser(usuarioId, filters);

    reply.status(200).send({
      success: true,
      data: boletos,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar boletos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetBoleto = async (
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
    const boleto = await getBoletoById(new Types.ObjectId(id) as BoletoId);

    if (!boleto) {
      reply.status(404).send({ error: 'Boleto não encontrado' });
      return;
    }

    if (boleto.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    reply.status(200).send({
      success: true,
      data: boleto,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar boleto',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateBoleto = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as UpdateBoletoBody;

  try {
    const existingBoleto = await getBoletoById(new Types.ObjectId(id) as BoletoId);

    if (!existingBoleto) {
      reply.status(404).send({ error: 'Boleto não encontrado' });
      return;
    }

    if (existingBoleto.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const data: UpdateBoletoDTO = body;
    const updated = await updateBoleto(new Types.ObjectId(id) as BoletoId, data);

    reply.status(200).send({
      success: true,
      message: 'Boleto atualizado com sucesso',
      data: updated,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar boleto',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteBoleto = async (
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
    const deleted = await deleteBoleto(new Types.ObjectId(id) as BoletoId, usuarioId);

    if (!deleted) {
      reply.status(404).send({ error: 'Boleto não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Boleto deletado com sucesso',
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao deletar boleto',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handlePayBoleto = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as PayBoletoBody;

  try {
    const boleto = await getBoletoById(new Types.ObjectId(id) as BoletoId);

    if (!boleto) {
      reply.status(404).send({ error: 'Boleto não encontrado' });
      return;
    }

    if (boleto.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const dataPagamento = body.dataPagamento ? new Date(body.dataPagamento) : undefined;
    const contaId = body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined;

    const result = await payBoleto({
      boletoId: new Types.ObjectId(id) as BoletoId,
      dataPagamento,
      contaId,
    });

    reply.status(200).send({
      success: true,
      message: 'Boleto pago com sucesso e transação criada',
      data: result,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao pagar boleto',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleCancelBoleto = async (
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
    const boleto = await getBoletoById(new Types.ObjectId(id) as BoletoId);

    if (!boleto) {
      reply.status(404).send({ error: 'Boleto não encontrado' });
      return;
    }

    if (boleto.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const canceled = await cancelBoleto(new Types.ObjectId(id) as BoletoId);

    reply.status(200).send({
      success: true,
      message: 'Boleto cancelado com sucesso',
      data: canceled,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao cancelar boleto',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetUpcomingDueDates = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as UpcomingDueDatesQuery;
  const days = query.days ? Number.parseInt(query.days, 10) : 7;

  try {
    const boletos = await getUpcomingDueDates(usuarioId, days);

    reply.status(200).send({
      success: true,
      data: boletos,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar vencimentos próximos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleMarkBoletoAsPaid = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as MarkBoletoAsPaidBody;

  try {
    const dataPagamento = body.dataPagamento ? new Date(body.dataPagamento) : undefined;

    const boleto = await markBoletoAsPaid({
      boletoId: new Types.ObjectId(id) as BoletoId,
      dataPagamento,
      usuarioId,
    });

    reply.status(200).send({
      success: true,
      message: 'Boleto marcado como pago com sucesso',
      data: boleto,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao marcar boleto como pago',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const boletoRoutes = async (app: FastifyInstance): Promise<void> => {
  app.addHook('onRequest', authMiddleware);

  app.post('/', handleCreateBoleto);
  app.get('/', handleListBoletos);
  app.get('/vencimentos', handleGetUpcomingDueDates);
  app.get('/:id', handleGetBoleto);
  app.put('/:id', handleUpdateBoleto);
  app.delete('/:id', handleDeleteBoleto);
  app.post('/:id/pagar', handlePayBoleto);
  app.post('/:id/marcar-pago', handleMarkBoletoAsPaid);
  app.post('/:id/cancelar', handleCancelBoleto);
};
