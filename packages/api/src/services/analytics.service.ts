import type {
  CategoryDistribution,
  ForecastDataPoint,
  Insight,
  NetWorthDataPoint,
  SpendingComparison,
  TrendDataPoint,
} from '@my-billings/shared/types/analytics.types';
import { format, startOfMonth, subMonths } from 'date-fns';
import { CartaoModel } from '../models/cartao.model';
import { ContaModel } from '../models/conta.model';
import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import { TransacaoModel } from '../models/transacao.model';
import type { UsuarioId } from '../models/types/branded-ids';
import { calcularFatura } from './cartao.service';

const CATEGORY_COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#6366f1', // indigo
  '#06b6d4', // cyan
];

/**
 * Get spending trends over specified months
 */
export async function getSpendingTrends(
  usuarioId: UsuarioId,
  months: 3 | 6 | 12 = 6
): Promise<TrendDataPoint[]> {
  const hoje = new Date();
  const dataInicio = startOfMonth(subMonths(hoje, months - 1));

  const transacoes = await TransacaoModel.find({
    usuarioId,
    data: { $gte: dataInicio },
    status: 'efetivada',
  }).sort({ data: 1 });

  const dadosPorMes = new Map<string, { receitas: number; despesas: number }>();

  for (const transacao of transacoes) {
    const mes = format(transacao.data, 'yyyy-MM');

    if (!dadosPorMes.has(mes)) {
      dadosPorMes.set(mes, { receitas: 0, despesas: 0 });
    }

    const dados = dadosPorMes.get(mes)!;

    if (transacao.tipo === 'receita') {
      dados.receitas += transacao.valor;
    } else if (transacao.tipo === 'despesa') {
      dados.despesas += transacao.valor;
    }
  }

  // Fill in missing months with zeros
  const resultado: TrendDataPoint[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const mes = format(subMonths(hoje, i), 'yyyy-MM');
    const dados = dadosPorMes.get(mes) || { receitas: 0, despesas: 0 };

    resultado.push({
      month: mes,
      receitas: Math.round(dados.receitas * 100) / 100,
      despesas: Math.round(dados.despesas * 100) / 100,
      saldo: Math.round((dados.receitas - dados.despesas) * 100) / 100,
    });
  }

  return resultado;
}

/**
 * Get category distribution for pie/donut charts
 */
export async function getCategoryDistribution(
  usuarioId: UsuarioId,
  mes?: number,
  ano?: number
): Promise<CategoryDistribution[]> {
  const hoje = new Date();
  const mesAtual = mes ?? hoje.getMonth() + 1;
  const anoAtual = ano ?? hoje.getFullYear();

  const inicioMes = new Date(Date.UTC(anoAtual, mesAtual - 1, 1, 0, 0, 0));
  const fimMes = new Date(Date.UTC(anoAtual, mesAtual, 0, 23, 59, 59, 999));

  const transacoes = await TransacaoModel.find({
    usuarioId,
    tipo: 'despesa',
    data: { $gte: inicioMes, $lte: fimMes },
    status: 'efetivada',
  }).populate('categoriaId');

  const porCategoria = new Map<string, { nome: string; total: number }>();

  let totalDespesas = 0;

  for (const transacao of transacoes) {
    const categoria = transacao.categoriaId as unknown as {
      _id: string;
      nome: string;
    };

    if (!categoria) {
      continue;
    }

    const catId = categoria._id.toString();

    if (!porCategoria.has(catId)) {
      porCategoria.set(catId, { nome: categoria.nome, total: 0 });
    }

    porCategoria.get(catId)!.total += transacao.valor;
    totalDespesas += transacao.valor;
  }

  if (totalDespesas === 0) {
    return [];
  }

  // Convert to array and calculate percentages
  const resultado: CategoryDistribution[] = [];
  let colorIndex = 0;

  for (const [catId, dados] of porCategoria.entries()) {
    const percentual = (dados.total / totalDespesas) * 100;

    resultado.push({
      categoriaId: catId,
      categoriaNome: dados.nome,
      valor: Math.round(dados.total * 100) / 100,
      percentual: Math.round(percentual * 10) / 10,
      cor: CATEGORY_COLORS[colorIndex % CATEGORY_COLORS.length],
    });

    colorIndex++;
  }

  // Sort by value descending and limit to top 10
  resultado.sort((a, b) => b.valor - a.valor);

  // If more than 5 categories, group the rest as "Outros"
  if (resultado.length > 5) {
    const top5 = resultado.slice(0, 5);
    const outros = resultado.slice(5);

    const outrosTotal = outros.reduce((sum, cat) => sum + cat.valor, 0);
    const outrosPercentual = outros.reduce((sum, cat) => sum + cat.percentual, 0);

    top5.push({
      categoriaId: 'outros',
      categoriaNome: 'Outros',
      valor: Math.round(outrosTotal * 100) / 100,
      percentual: Math.round(outrosPercentual * 10) / 10,
      cor: '#6b7280', // gray
    });

    return top5;
  }

  return resultado;
}

/**
 * Get net worth history over specified months
 */
export async function getNetWorthHistory(
  usuarioId: UsuarioId,
  months: 6 | 12 = 6
): Promise<NetWorthDataPoint[]> {
  const hoje = new Date();
  const resultado: NetWorthDataPoint[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const data = subMonths(hoje, i);
    const mes = format(data, 'yyyy-MM');

    // Get accounts balance at that time
    const contas = await ContaModel.find({ usuarioId, ativo: true });
    const totalContas = contas.reduce((sum, conta) => sum + conta.saldoAtual, 0);

    // Get credit cards debt at that time
    const cartoes = await CartaoModel.find({ usuarioId, ativo: true });
    let totalCartoes = 0;

    for (const cartao of cartoes) {
      const fatura = await calcularFatura(cartao._id);
      totalCartoes += fatura;
    }

    // Get loans debt at that time
    const emprestimos = await EmprestimoModel.find({ usuarioId, status: 'ativo' });
    let totalEmprestimos = 0;

    for (const emprestimo of emprestimos) {
      const parcelas = await ParcelaModel.find({
        emprestimoId: emprestimo._id,
        status: 'pendente',
      });
      totalEmprestimos += parcelas.reduce((sum, p) => sum + p.valor, 0);
    }

    const patrimonioLiquido = totalContas - totalCartoes - totalEmprestimos;

    resultado.push({
      month: mes,
      valor: Math.round(patrimonioLiquido * 100) / 100,
      breakdown: {
        totalContas: Math.round(totalContas * 100) / 100,
        totalCartoes: Math.round(totalCartoes * 100) / 100,
        totalEmprestimos: Math.round(totalEmprestimos * 100) / 100,
      },
    });
  }

  return resultado;
}

/**
 * Get spending comparison (MoM)
 */
export async function getSpendingComparison(usuarioId: UsuarioId): Promise<SpendingComparison> {
  const hoje = new Date();

  // Current month
  const inicioMesAtual = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth(), 1, 0, 0, 0));
  const fimMesAtual = new Date(
    Date.UTC(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59, 999)
  );

  // Previous month
  const inicioMesAnterior = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth() - 1, 1, 0, 0, 0));
  const fimMesAnterior = new Date(
    Date.UTC(hoje.getFullYear(), hoje.getMonth(), 0, 23, 59, 59, 999)
  );

  const [transacoesAtual, transacoesAnterior] = await Promise.all([
    TransacaoModel.find({
      usuarioId,
      tipo: 'despesa',
      data: { $gte: inicioMesAtual, $lte: fimMesAtual },
      status: 'efetivada',
    }),
    TransacaoModel.find({
      usuarioId,
      tipo: 'despesa',
      data: { $gte: inicioMesAnterior, $lte: fimMesAnterior },
      status: 'efetivada',
    }),
  ]);

  const mesAtual = transacoesAtual.reduce((sum, t) => sum + t.valor, 0);
  const mesAnterior = transacoesAnterior.reduce((sum, t) => sum + t.valor, 0);

  const variacao = mesAtual - mesAnterior;
  const percentualVariacao = mesAnterior > 0 ? (variacao / mesAnterior) * 100 : 0;

  let tendencia: 'aumento' | 'reducao' | 'estavel' = 'estavel';

  if (Math.abs(percentualVariacao) >= 5) {
    tendencia = percentualVariacao > 0 ? 'aumento' : 'reducao';
  }

  return {
    mesAtual: Math.round(mesAtual * 100) / 100,
    mesAnterior: Math.round(mesAnterior * 100) / 100,
    variacao: Math.round(variacao * 100) / 100,
    percentualVariacao: Math.round(percentualVariacao * 10) / 10,
    tendencia,
  };
}

/**
 * Generate smart insights from financial data
 */
export async function generateInsights(usuarioId: UsuarioId): Promise<Insight[]> {
  const insights: Insight[] = [];

  // Insight 1: Spending comparison
  const comparison = await getSpendingComparison(usuarioId);

  if (comparison.tendencia === 'aumento' && comparison.percentualVariacao > 10) {
    insights.push({
      id: 'spending-increase',
      tipo: 'spending',
      severidade: 'warning',
      titulo: 'Gastos em Alta',
      descricao: `Seus gastos aumentaram ${comparison.percentualVariacao.toFixed(1)}% em relação ao mês anterior (+R$ ${comparison.variacao.toFixed(2)}).`,
      acao: {
        label: 'Ver transações',
        link: '/transacoes',
      },
      geradoEm: new Date().toISOString(),
    });
  } else if (comparison.tendencia === 'reducao' && Math.abs(comparison.percentualVariacao) > 10) {
    insights.push({
      id: 'spending-decrease',
      tipo: 'saving',
      severidade: 'success',
      titulo: 'Economia em Andamento!',
      descricao: `Você reduziu seus gastos em ${Math.abs(comparison.percentualVariacao).toFixed(1)}% este mês (R$ ${Math.abs(comparison.variacao).toFixed(2)}).`,
      geradoEm: new Date().toISOString(),
    });
  }

  // Insight 2: Highest spending category
  const categories = await getCategoryDistribution(usuarioId);

  if (categories.length > 0) {
    const topCategory = categories[0];

    if (topCategory.percentual > 30) {
      insights.push({
        id: 'top-category',
        tipo: 'spending',
        severidade: 'info',
        titulo: `${topCategory.categoriaNome} Representa ${topCategory.percentual.toFixed(0)}% dos Gastos`,
        descricao: `Você gastou R$ ${topCategory.valor.toFixed(2)} em ${topCategory.categoriaNome} este mês.`,
        acao: {
          label: 'Ver detalhes',
          link: `/transacoes?categoria=${topCategory.categoriaId}`,
        },
        geradoEm: new Date().toISOString(),
      });
    }
  }

  // Insight 3: Net worth trend
  const netWorth = await getNetWorthHistory(usuarioId, 6);

  if (netWorth.length >= 2) {
    const atual = netWorth[netWorth.length - 1].valor;
    const anterior = netWorth[netWorth.length - 2].valor;
    const crescimento = atual - anterior;
    const percentualCrescimento = anterior !== 0 ? (crescimento / Math.abs(anterior)) * 100 : 0;

    if (crescimento > 0 && percentualCrescimento > 5) {
      insights.push({
        id: 'net-worth-growth',
        tipo: 'saving',
        severidade: 'success',
        titulo: 'Patrimônio em Crescimento',
        descricao: `Seu patrimônio líquido cresceu R$ ${crescimento.toFixed(2)} no último mês (+${percentualCrescimento.toFixed(1)}%).`,
        geradoEm: new Date().toISOString(),
      });
    } else if (crescimento < 0 && Math.abs(percentualCrescimento) > 10) {
      insights.push({
        id: 'net-worth-decline',
        tipo: 'trend',
        severidade: 'warning',
        titulo: 'Patrimônio em Queda',
        descricao: `Seu patrimônio líquido diminuiu R$ ${Math.abs(crescimento).toFixed(2)} no último mês (${percentualCrescimento.toFixed(1)}%).`,
        acao: {
          label: 'Revisar orçamento',
          link: '/orcamentos',
        },
        geradoEm: new Date().toISOString(),
      });
    }
  }

  return insights;
}

/**
 * Simple cashflow forecast using linear projection
 */
export async function getCashflowForecast(
  usuarioId: UsuarioId,
  days: 7 | 15 | 30 = 30
): Promise<ForecastDataPoint[]> {
  // Get current balance
  const contas = await ContaModel.find({ usuarioId, ativo: true });
  let saldoAtual = contas.reduce((sum, conta) => sum + conta.saldoAtual, 0);

  // Get average daily spending for last 30 days
  const hoje = new Date();
  const dataInicio = new Date(hoje);
  dataInicio.setDate(dataInicio.getDate() - 30);

  const transacoes = await TransacaoModel.find({
    usuarioId,
    data: { $gte: dataInicio, $lte: hoje },
    status: 'efetivada',
  });

  const totalReceitas = transacoes
    .filter((t) => t.tipo === 'receita')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalDespesas = transacoes
    .filter((t) => t.tipo === 'despesa')
    .reduce((sum, t) => sum + t.valor, 0);

  const mediaDiariaReceitas = totalReceitas / 30;
  const mediaDiariaDespesas = totalDespesas / 30;

  // Project forward
  const resultado: ForecastDataPoint[] = [];

  for (let i = 0; i <= days; i++) {
    const data = new Date(hoje);
    data.setDate(data.getDate() + i);

    saldoAtual += mediaDiariaReceitas - mediaDiariaDespesas;

    let confianca: 'alta' | 'media' | 'baixa' = 'alta';

    if (i > 15) {
      confianca = 'media';
    }

    if (i > 20) {
      confianca = 'baixa';
    }

    resultado.push({
      date: format(data, 'yyyy-MM-dd'),
      projetado: Math.round(saldoAtual * 100) / 100,
      confianca,
      breakdown: {
        receitasEsperadas: Math.round(mediaDiariaReceitas * 100) / 100,
        despesasEsperadas: Math.round(mediaDiariaDespesas * 100) / 100,
      },
    });
  }

  return resultado;
}
