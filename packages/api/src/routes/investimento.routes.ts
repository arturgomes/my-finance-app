import type {
  Indexador,
  LiquidezInvestimento,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
  TipoRendimento,
} from '@my-billings/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { ContaId, InvestimentoId, MetaId, UsuarioId } from '../models/types/branded-ids';
import {
  type CreateInvestimentoDTO,
  calcularMetricas,
  createInvestimento,
  deleteInvestimento,
  desvincularInvestimentoDeMeta,
  getInvestimentoById,
  listInvestimentosByUser,
  type RegistrarAporteDTO,
  type RegistrarRendimentoDTO,
  type RegistrarResgateDTO,
  registrarAporte,
  registrarRendimento,
  registrarResgate,
  updateInvestimento,
  vincularInvestimentoAMeta,
} from '../services/investimentos.service';

type CreateInvestimentoBody = {
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: string;
  dataVencimento?: string;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez: LiquidezInvestimento;
  contaId?: string;
  metaId?: string;
  criarTransacao?: boolean;
};

type UpdateInvestimentoBody = {
  descricao?: string;
  valorAtual?: number;
  dataVencimento?: string;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez?: LiquidezInvestimento;
  status?: StatusInvestimento;
};

type ListInvestimentosQuery = {
  status?: StatusInvestimento;
  tipo?: TipoInvestimento;
  perfilRisco?: PerfilRisco;
};

type RegistrarAporteBody = {
  data: string;
  valor: number;
  contaId?: string;
};

type RegistrarResgateBody = {
  dataResgate: string;
  valorBruto: number;
  tipo: 'parcial' | 'total';
  contaId?: string;
};

type RegistrarRendimentoBody = {
  data: string;
  valor: number;
  tipo: TipoRendimento;
};

type VincularMetaBody = {
  metaId: string;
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

const handleCreateInvestimento = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateInvestimentoBody;

  const data: CreateInvestimentoDTO = {
    usuarioId,
    descricao: body.descricao,
    tipoInvestimento: body.tipoInvestimento,
    perfilRisco: body.perfilRisco,
    valorAplicado: body.valorAplicado,
    valorAtual: body.valorAtual,
    dataAplicacao: new Date(body.dataAplicacao),
    dataVencimento: body.dataVencimento ? new Date(body.dataVencimento) : undefined,
    taxaRendimento: body.taxaRendimento,
    indexador: body.indexador,
    liquidez: body.liquidez,
    contaId: body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined,
    metaId: body.metaId ? (new Types.ObjectId(body.metaId) as MetaId) : undefined,
    criarTransacao: body.criarTransacao,
  };

  try {
    const result = await createInvestimento(data);

    reply.status(201).send({
      success: true,
      message: 'Investimento criado com sucesso',
      investimento: result.investimento,
      transacao: result.transacao,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao criar investimento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListInvestimentos = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListInvestimentosQuery;

  try {
    const investimentos = await listInvestimentosByUser(usuarioId, {
      status: query.status,
      tipoInvestimento: query.tipo,
      perfilRisco: query.perfilRisco,
    });

    reply.status(200).send({
      success: true,
      investimentos,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar investimentos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetInvestimento = async (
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
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    reply.status(200).send({
      success: true,
      investimento,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar investimento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateInvestimento = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as UpdateInvestimentoBody;

  try {
    const existing = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!existing) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (existing.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const updated = await updateInvestimento(new Types.ObjectId(id) as InvestimentoId, {
      usuarioId,
      descricao: body.descricao,
      valorAtual: body.valorAtual,
      dataVencimento: body.dataVencimento ? new Date(body.dataVencimento) : undefined,
      taxaRendimento: body.taxaRendimento,
      indexador: body.indexador,
      liquidez: body.liquidez,
      status: body.status,
    });

    if (!updated) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Investimento atualizado com sucesso',
      investimento: updated,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar investimento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteInvestimento = async (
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
    const existing = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!existing) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (existing.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const deleted = await deleteInvestimento({
      investimentoId: new Types.ObjectId(id) as InvestimentoId,
      usuarioId,
    });

    if (!deleted) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Investimento deletado com sucesso',
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao deletar investimento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetMetricas = async (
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
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const metricas = await calcularMetricas(new Types.ObjectId(id) as InvestimentoId, usuarioId);

    reply.status(200).send({
      success: true,
      metricas,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao calcular métricas',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleRegistrarAporte = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as RegistrarAporteBody;

  try {
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const data: RegistrarAporteDTO = {
      investimentoId: new Types.ObjectId(id) as InvestimentoId,
      usuarioId,
      data: new Date(body.data),
      valor: body.valor,
      contaId: body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined,
    };

    const result = await registrarAporte(data);

    reply.status(200).send({
      success: true,
      message: 'Aporte registrado com sucesso',
      investimento: result.investimento,
      transacao: result.transacao,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao registrar aporte',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleRegistrarResgate = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as RegistrarResgateBody;

  try {
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const data: RegistrarResgateDTO = {
      investimentoId: new Types.ObjectId(id) as InvestimentoId,
      usuarioId,
      data: new Date(body.dataResgate),
      valorBruto: body.valorBruto,
      tipo: body.tipo,
      contaId: body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined,
    };

    const result = await registrarResgate(data);

    reply.status(200).send({
      success: true,
      message: 'Resgate registrado com sucesso',
      investimento: result.investimento,
      transacao: result.transacao,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao registrar resgate',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleRegistrarRendimento = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as RegistrarRendimentoBody;

  try {
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const data: RegistrarRendimentoDTO = {
      investimentoId: new Types.ObjectId(id) as InvestimentoId,
      usuarioId,
      data: new Date(body.data),
      valor: body.valor,
      tipo: body.tipo,
    };

    const result = await registrarRendimento(data);

    reply.status(200).send({
      success: true,
      message: 'Rendimento registrado com sucesso',
      investimento: result.investimento,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao registrar rendimento',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleVincularMeta = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as VincularMetaBody;

  try {
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const result = await vincularInvestimentoAMeta({
      investimentoId: new Types.ObjectId(id) as InvestimentoId,
      metaId: new Types.ObjectId(body.metaId) as MetaId,
      usuarioId,
    });

    reply.status(200).send({
      success: true,
      message: 'Investimento vinculado à meta com sucesso',
      investimento: result.investimento,
      meta: result.meta,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao vincular investimento à meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDesvincularMeta = async (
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
    const investimento = await getInvestimentoById(new Types.ObjectId(id) as InvestimentoId);

    if (!investimento) {
      reply.status(404).send({ error: 'Investimento não encontrado' });
      return;
    }

    if (investimento.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const updated = await desvincularInvestimentoDeMeta({
      investimentoId: new Types.ObjectId(id) as InvestimentoId,
      usuarioId,
    });

    reply.status(200).send({
      success: true,
      message: 'Investimento desvinculado da meta com sucesso',
      investimento: updated,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao desvincular investimento da meta',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const investimentoRoutes = async (app: FastifyInstance): Promise<void> => {
  app.addHook('onRequest', authMiddleware);

  // CRUD básico
  app.post('/', handleCreateInvestimento);
  app.get('/', handleListInvestimentos);
  app.get('/:id', handleGetInvestimento);
  app.put('/:id', handleUpdateInvestimento);
  app.delete('/:id', handleDeleteInvestimento);

  // Métricas
  app.get('/:id/metricas', handleGetMetricas);

  // Movimentações
  app.post('/:id/aportes', handleRegistrarAporte);
  app.post('/:id/resgates', handleRegistrarResgate);
  app.post('/:id/rendimentos', handleRegistrarRendimento);

  // Vinculação com metas
  app.post('/:id/vincular-meta', handleVincularMeta);
  app.delete('/:id/desvincular-meta', handleDesvincularMeta);
};
