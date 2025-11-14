export type DadosPatrimonio = {
  saldoContas: number;
  limiteDisponivel: number;
  dividaCartoes: number;
  dividaEmprestimos: number;
};

export type DadosMensais = {
  mesAtual: {
    receitas: number;
    despesas: number;
  };
  mesAnterior: {
    receitas: number;
    despesas: number;
  };
};

export type VariacaoMensal = {
  variacao: number;
  percentual: number;
};

export type TransacaoAgrupada = {
  categoriaId: string;
  categoriaNome: string;
  valor: number;
};

export type AgrupamentoCategoria = {
  categoriaId: string;
  categoriaNome: string;
  total: number;
};

export type AgrupamentoCategoriaComPercentual = AgrupamentoCategoria & {
  percentual: number;
};

export const calcularPatrimonioLiquido = (dados: DadosPatrimonio): number => {
  const { saldoContas, limiteDisponivel, dividaCartoes, dividaEmprestimos } = dados;

  return saldoContas + limiteDisponivel - dividaCartoes - dividaEmprestimos;
};

export const calcularVariacaoMensal = (dados: DadosMensais): VariacaoMensal => {
  const saldoAtual = dados.mesAtual.receitas - dados.mesAtual.despesas;
  const saldoAnterior = dados.mesAnterior.receitas - dados.mesAnterior.despesas;

  const variacao = saldoAtual - saldoAnterior;

  if (saldoAnterior === 0) {
    return { variacao, percentual: 0 };
  }

  const percentual = Math.round((variacao / saldoAnterior) * 100 * 100) / 100;

  return { variacao, percentual };
};

export const agruparPorCategoria = (transacoes: TransacaoAgrupada[]): AgrupamentoCategoria[] => {
  if (transacoes.length === 0) {
    return [];
  }

  const agrupamentos = new Map<string, AgrupamentoCategoria>();

  for (const transacao of transacoes) {
    const existing = agrupamentos.get(transacao.categoriaId);

    if (existing) {
      existing.total = Math.round((existing.total + transacao.valor) * 100) / 100;
    } else {
      agrupamentos.set(transacao.categoriaId, {
        categoriaId: transacao.categoriaId,
        categoriaNome: transacao.categoriaNome,
        total: Math.round(transacao.valor * 100) / 100,
      });
    }
  }

  return Array.from(agrupamentos.values()).sort((a, b) => b.total - a.total);
};

export const calcularPercentuais = (
  agrupamentos: AgrupamentoCategoria[]
): AgrupamentoCategoriaComPercentual[] => {
  if (agrupamentos.length === 0) {
    return [];
  }

  const total = agrupamentos.reduce((sum, item) => sum + item.total, 0);

  if (total === 0) {
    return agrupamentos.map((item) => ({ ...item, percentual: 0 }));
  }

  return agrupamentos.map((item) => ({
    ...item,
    percentual: Math.round((item.total / total) * 100 * 100) / 100,
  }));
};
