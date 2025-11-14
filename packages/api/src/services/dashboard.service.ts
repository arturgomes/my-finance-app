import { CartaoModel } from '../models/cartao.model';
import { ContaModel } from '../models/conta.model';
import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import { TransacaoModel } from '../models/transacao.model';
import type { UsuarioId } from '../models/types/branded-ids';
import type { Alerta } from './alerts.service';
import { verificarLimiteCartao, verificarParcelaAtrasada } from './alerts.service';
import { calcularFatura } from './cartao.service';
import {
  type AgrupamentoCategoriaComPercentual,
  agruparPorCategoria,
  calcularPatrimonioLiquido,
  calcularPercentuais,
  calcularVariacaoMensal,
  type TransacaoAgrupada,
} from './dashboard.calculator';

export type SaldoConsolidado = {
  totalContas: number;
  totalCartoes: number;
  totalEmprestimos: number;
  patrimonioLiquido: number;
};

export type ResumoMensal = {
  receitas: number;
  despesas: number;
  saldo: number;
  variacao: number;
  percentualVariacao: number;
};

export type Vencimento = {
  id: string;
  tipo: 'fatura' | 'parcela';
  descricao: string;
  valor: number;
  dataVencimento: Date;
  cartaoId?: string;
  emprestimoId?: string;
};

export const getSaldoConsolidado = async (usuarioId: UsuarioId): Promise<SaldoConsolidado> => {
  const contas = await ContaModel.find({ usuarioId, ativo: true });
  const cartoes = await CartaoModel.find({ usuarioId, ativo: true });

  const totalContas = contas.reduce((sum, conta) => sum + conta.saldoAtual, 0);

  // Calcular total de cartões em tempo real
  let totalCartoes = 0;
  for (const cartao of cartoes) {
    const faturaAtual = await calcularFatura(cartao._id);
    totalCartoes += faturaAtual;
  }

  const totalEmprestimos = await calcularTotalEmprestimosDevidos(usuarioId);

  const patrimonioLiquido = calcularPatrimonioLiquido({
    saldoContas: totalContas,
    limiteDisponivel: 0,
    dividaCartoes: totalCartoes,
    dividaEmprestimos: totalEmprestimos,
  });

  return {
    totalContas: Math.round(totalContas * 100) / 100,
    totalCartoes: Math.round(totalCartoes * 100) / 100,
    totalEmprestimos: Math.round(totalEmprestimos * 100) / 100,
    patrimonioLiquido: Math.round(patrimonioLiquido * 100) / 100,
  };
};

const calcularTotalEmprestimosDevidos = async (usuarioId: UsuarioId): Promise<number> => {
  const emprestimos = await EmprestimoModel.find({ usuarioId, status: 'ativo' });

  let total = 0;

  for (const emprestimo of emprestimos) {
    const parcelasPendentes = await ParcelaModel.find({
      emprestimoId: emprestimo._id,
      status: 'pendente',
    });

    total += parcelasPendentes.reduce((sum, parcela) => sum + parcela.valor, 0);
  }

  return total;
};

export const getResumoMensal = async (
  usuarioId: UsuarioId,
  mes: number,
  ano: number
): Promise<ResumoMensal> => {
  const inicioMes = new Date(Date.UTC(ano, mes - 1, 1, 0, 0, 0));
  const fimMes = new Date(Date.UTC(ano, mes, 0, 23, 59, 59, 999));

  const transacoes = await TransacaoModel.find({
    usuarioId,
    data: { $gte: inicioMes, $lte: fimMes },
    status: 'efetivada',
  });

  const receitas = transacoes
    .filter((t) => t.tipo === 'receita')
    .reduce((sum, t) => sum + t.valor, 0);

  const despesas = transacoes
    .filter((t) => t.tipo === 'despesa')
    .reduce((sum, t) => sum + t.valor, 0);

  const saldo = receitas - despesas;

  const mesAnterior = mes === 1 ? 12 : mes - 1;
  const anoAnterior = mes === 1 ? ano - 1 : ano;

  const inicioMesAnterior = new Date(Date.UTC(anoAnterior, mesAnterior - 1, 1, 0, 0, 0));
  const fimMesAnterior = new Date(Date.UTC(anoAnterior, mesAnterior, 0, 23, 59, 59, 999));

  const transacoesAnterior = await TransacaoModel.find({
    usuarioId,
    data: { $gte: inicioMesAnterior, $lte: fimMesAnterior },
    status: 'efetivada',
  });

  const receitasAnterior = transacoesAnterior
    .filter((t) => t.tipo === 'receita')
    .reduce((sum, t) => sum + t.valor, 0);

  const despesasAnterior = transacoesAnterior
    .filter((t) => t.tipo === 'despesa')
    .reduce((sum, t) => sum + t.valor, 0);

  const variacao = calcularVariacaoMensal({
    mesAtual: { receitas, despesas },
    mesAnterior: { receitas: receitasAnterior, despesas: despesasAnterior },
  });

  return {
    receitas: Math.round(receitas * 100) / 100,
    despesas: Math.round(despesas * 100) / 100,
    saldo: Math.round(saldo * 100) / 100,
    variacao: Math.round(variacao.variacao * 100) / 100,
    percentualVariacao: variacao.percentual,
  };
};

export const getProximosVencimentos = async (
  usuarioId: UsuarioId,
  dias = 7
): Promise<Vencimento[]> => {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const dataLimite = new Date(hoje);
  dataLimite.setDate(dataLimite.getDate() + dias);
  dataLimite.setHours(23, 59, 59, 999);

  const parcelas = await ParcelaModel.find({
    dataVencimento: { $gte: hoje, $lte: dataLimite },
    status: 'pendente',
  }).populate('emprestimoId');

  const vencimentos: Vencimento[] = [];

  for (const parcela of parcelas) {
    const emprestimo = parcela.emprestimoId as unknown as {
      _id: string;
      descricao: string;
      usuarioId: string;
    };

    if (emprestimo && emprestimo.usuarioId.toString() === usuarioId.toString()) {
      vencimentos.push({
        id: parcela._id.toString(),
        tipo: 'parcela',
        descricao: `Parcela ${parcela.numero} - ${emprestimo.descricao}`,
        valor: parcela.valor,
        dataVencimento: parcela.dataVencimento,
        emprestimoId: emprestimo._id.toString(),
      });
    }
  }

  return vencimentos.sort((a, b) => a.dataVencimento.getTime() - b.dataVencimento.getTime());
};

export const getGastosPorCategoria = async (
  usuarioId: UsuarioId,
  mes: number,
  ano: number,
  limite = 5
): Promise<AgrupamentoCategoriaComPercentual[]> => {
  const inicioMes = new Date(Date.UTC(ano, mes - 1, 1, 0, 0, 0));
  const fimMes = new Date(Date.UTC(ano, mes, 0, 23, 59, 59, 999));

  const transacoes = await TransacaoModel.find({
    usuarioId,
    tipo: 'despesa',
    data: { $gte: inicioMes, $lte: fimMes },
    status: 'efetivada',
  }).populate('categoriaId');

  const transacoesAgrupadas: TransacaoAgrupada[] = transacoes.map((t) => {
    const categoria = t.categoriaId as unknown as { _id: string; nome: string };
    return {
      categoriaId: categoria._id.toString(),
      categoriaNome: categoria.nome,
      valor: t.valor,
    };
  });

  const agrupamentos = agruparPorCategoria(transacoesAgrupadas);
  const comPercentuais = calcularPercentuais(agrupamentos);

  return comPercentuais.slice(0, limite);
};

const getAlertasCartoes = async (usuarioId: UsuarioId): Promise<Alerta[]> => {
  const cartoes = await CartaoModel.find({ usuarioId, ativo: true });
  const alertas: Alerta[] = [];

  for (const cartao of cartoes) {
    if (cartao.limite === 0) {
      continue;
    }

    const faturaAtual = await calcularFatura(cartao._id);

    const alerta = verificarLimiteCartao({
      id: cartao._id.toString(),
      nome: cartao.nome,
      faturaAtual,
      limite: cartao.limite ?? 0,
    });

    if (alerta) {
      alertas.push(alerta);
    }
  }

  return alertas;
};

const getAlertasParcelasAtrasadas = async (usuarioId: UsuarioId): Promise<Alerta[]> => {
  const parcelasAtrasadas = await ParcelaModel.find({
    status: 'pendente',
    dataVencimento: { $lt: new Date() },
  }).populate('emprestimoId');

  const alertas: Alerta[] = [];

  for (const parcela of parcelasAtrasadas) {
    const emprestimo = parcela.emprestimoId as unknown as {
      _id: string;
      descricao: string;
      usuarioId: string;
    };

    if (!emprestimo || emprestimo.usuarioId.toString() !== usuarioId.toString()) {
      continue;
    }

    const alerta = verificarParcelaAtrasada({
      id: parcela._id.toString(),
      numero: parcela.numero,
      valor: parcela.valor,
      dataVencimento: parcela.dataVencimento,
      emprestimoId: emprestimo._id.toString(),
      emprestimoDescricao: emprestimo.descricao,
    });

    if (alerta) {
      alertas.push(alerta);
    }
  }

  return alertas;
};

const ordenarAlertasPorSeveridade = (alertas: Alerta[]): Alerta[] => {
  const severidadeOrdem = { critica: 0, alta: 1, media: 2, baixa: 3 };
  return alertas.sort((a, b) => severidadeOrdem[a.severidade] - severidadeOrdem[b.severidade]);
};

export const getAlertas = async (usuarioId: UsuarioId): Promise<Alerta[]> => {
  const alertasCartoes = await getAlertasCartoes(usuarioId);
  const alertasParcelas = await getAlertasParcelasAtrasadas(usuarioId);

  const todosAlertas = [...alertasCartoes, ...alertasParcelas];

  return ordenarAlertasPorSeveridade(todosAlertas);
};

export type DashboardData = {
  saldo: SaldoConsolidado;
  resumo: ResumoMensal;
  vencimentos: Vencimento[];
  gastosPorCategoria: AgrupamentoCategoriaComPercentual[];
  alertas: Alerta[];
};

export const getDashboardData = async (
  usuarioId: UsuarioId,
  mes?: number,
  ano?: number
): Promise<DashboardData> => {
  const hoje = new Date();
  const mesAtual = mes || hoje.getMonth() + 1;
  const anoAtual = ano || hoje.getFullYear();

  const [saldo, resumo, vencimentos, gastosPorCategoria, alertas] = await Promise.all([
    getSaldoConsolidado(usuarioId),
    getResumoMensal(usuarioId, mesAtual, anoAtual),
    getProximosVencimentos(usuarioId),
    getGastosPorCategoria(usuarioId, mesAtual, anoAtual),
    getAlertas(usuarioId),
  ]);

  return {
    saldo,
    resumo,
    vencimentos,
    gastosPorCategoria,
    alertas,
  };
};
