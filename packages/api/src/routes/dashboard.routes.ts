import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { UsuarioId } from '../models/types/branded-ids';
import {
  generateInsights,
  getCashflowForecast,
  getCategoryDistribution,
  getNetWorthHistory,
  getSpendingComparison,
  getSpendingTrends,
} from '../services/analytics.service';
import {
  getAlertas,
  getDashboardData,
  getGastosPorCategoria,
  getProximosVencimentos,
  getResumoMensal,
  getSaldoConsolidado,
} from '../services/dashboard.service';

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

type ResumoQueryParams = {
  mes?: string;
  ano?: string;
};

type GastosQueryParams = {
  mes?: string;
  ano?: string;
  limite?: string;
};

const getUserId = (request: AuthenticatedRequest): UsuarioId | null => {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
};

const handleGetDashboard = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ResumoQueryParams;
  const mes = query.mes ? Number.parseInt(query.mes, 10) : undefined;
  const ano = query.ano ? Number.parseInt(query.ano, 10) : undefined;

  try {
    const data = await getDashboardData(usuarioId, mes, ano);

    reply.status(200).send({
      success: true,
      data,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar dados do dashboard',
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
    const saldo = await getSaldoConsolidado(usuarioId);

    reply.status(200).send({
      success: true,
      data: saldo,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar saldo consolidado',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetResumoMensal = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ResumoQueryParams;

  const hoje = new Date();
  const mes = query.mes ? Number.parseInt(query.mes, 10) : hoje.getMonth() + 1;
  const ano = query.ano ? Number.parseInt(query.ano, 10) : hoje.getFullYear();

  if (mes < 1 || mes > 12) {
    reply.status(400).send({ error: 'Mês inválido. Deve estar entre 1 e 12.' });
    return;
  }

  try {
    const resumo = await getResumoMensal(usuarioId, mes, ano);

    reply.status(200).send({
      success: true,
      data: resumo,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar resumo mensal',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetVencimentos = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const vencimentos = await getProximosVencimentos(usuarioId);

    reply.status(200).send({
      success: true,
      data: vencimentos,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar próximos vencimentos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetGastos = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as GastosQueryParams;

  const hoje = new Date();
  const mes = query.mes ? Number.parseInt(query.mes, 10) : hoje.getMonth() + 1;
  const ano = query.ano ? Number.parseInt(query.ano, 10) : hoje.getFullYear();
  const limite = query.limite ? Number.parseInt(query.limite, 10) : 5;

  if (mes < 1 || mes > 12) {
    reply.status(400).send({ error: 'Mês inválido. Deve estar entre 1 e 12.' });
    return;
  }

  try {
    const gastos = await getGastosPorCategoria(usuarioId, mes, ano, limite);

    reply.status(200).send({
      success: true,
      data: gastos,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar gastos por categoria',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetAlertas = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const alertas = await getAlertas(usuarioId);

    reply.status(200).send({
      success: true,
      data: alertas,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar alertas',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

// Analytics Handlers

const handleGetTrends = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as { months?: string };
  const months = query.months ? (Number.parseInt(query.months, 10) as 3 | 6 | 12) : 6;

  if (![3, 6, 12].includes(months)) {
    reply.status(400).send({ error: 'Parâmetro months deve ser 3, 6 ou 12' });
    return;
  }

  try {
    const trends = await getSpendingTrends(usuarioId, months);

    reply.status(200).send({
      success: true,
      data: trends,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar tendências de gastos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetCategoryDistribution = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as { mes?: string; ano?: string };
  const mes = query.mes ? Number.parseInt(query.mes, 10) : undefined;
  const ano = query.ano ? Number.parseInt(query.ano, 10) : undefined;

  try {
    const distribution = await getCategoryDistribution(usuarioId, mes, ano);

    reply.status(200).send({
      success: true,
      data: distribution,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar distribuição por categoria',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetNetWorthHistory = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as { months?: string };
  const months = query.months ? (Number.parseInt(query.months, 10) as 6 | 12) : 6;

  if (![6, 12].includes(months)) {
    reply.status(400).send({ error: 'Parâmetro months deve ser 6 ou 12' });
    return;
  }

  try {
    const history = await getNetWorthHistory(usuarioId, months);

    reply.status(200).send({
      success: true,
      data: history,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar histórico de patrimônio',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetSpendingComparison = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const comparison = await getSpendingComparison(usuarioId);

    reply.status(200).send({
      success: true,
      data: comparison,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar comparação de gastos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetInsights = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  try {
    const insights = await generateInsights(usuarioId);

    reply.status(200).send({
      success: true,
      data: insights,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao gerar insights',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetCashflowForecast = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as { days?: string };
  const days = query.days ? (Number.parseInt(query.days, 10) as 7 | 15 | 30) : 30;

  if (![7, 15, 30].includes(days)) {
    reply.status(400).send({ error: 'Parâmetro days deve ser 7, 15 ou 30' });
    return;
  }

  try {
    const forecast = await getCashflowForecast(usuarioId, days);

    reply.status(200).send({
      success: true,
      data: forecast,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao gerar projeção de fluxo de caixa',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const dashboardRoutes = async (app: FastifyInstance): Promise<void> => {
  // Original routes
  app.get('/dashboard', { onRequest: [authMiddleware] }, handleGetDashboard);
  app.get('/dashboard/saldo', { onRequest: [authMiddleware] }, handleGetSaldoConsolidado);
  app.get('/dashboard/resumo', { onRequest: [authMiddleware] }, handleGetResumoMensal);
  app.get('/dashboard/vencimentos', { onRequest: [authMiddleware] }, handleGetVencimentos);
  app.get('/dashboard/gastos', { onRequest: [authMiddleware] }, handleGetGastos);
  app.get('/dashboard/alertas', { onRequest: [authMiddleware] }, handleGetAlertas);

  // Analytics routes
  app.get('/dashboard/analytics/trends', { onRequest: [authMiddleware] }, handleGetTrends);
  app.get(
    '/dashboard/analytics/category-distribution',
    { onRequest: [authMiddleware] },
    handleGetCategoryDistribution
  );
  app.get(
    '/dashboard/analytics/net-worth-history',
    { onRequest: [authMiddleware] },
    handleGetNetWorthHistory
  );
  app.get(
    '/dashboard/analytics/spending-comparison',
    { onRequest: [authMiddleware] },
    handleGetSpendingComparison
  );
  app.get('/dashboard/analytics/insights', { onRequest: [authMiddleware] }, handleGetInsights);
  app.get(
    '/dashboard/analytics/cashflow-forecast',
    { onRequest: [authMiddleware] },
    handleGetCashflowForecast
  );
};
