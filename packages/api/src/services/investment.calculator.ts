import type { TipoInvestimento } from '@my-billings/shared';

/**
 * Calcula rentabilidade acumulada em percentual
 * @param valorAplicado - Valor inicial investido
 * @param valorAtual - Valor atual do investimento
 * @returns Rentabilidade em % (pode ser negativa)
 */
export function calcularRentabilidade(valorAplicado: number, valorAtual: number): number {
  if (valorAplicado === 0) {
    return 0;
  }
  return ((valorAtual - valorAplicado) / valorAplicado) * 100;
}

/**
 * Calcula ganho/perda em reais
 * @param valorAplicado - Valor inicial investido
 * @param valorAtual - Valor atual do investimento
 * @returns Ganho (positivo) ou perda (negativo) em R$
 */
export function calcularGanhoPerda(valorAplicado: number, valorAtual: number): number {
  return valorAtual - valorAplicado;
}

/**
 * Calcula alíquota de IR conforme tabela regressiva
 * @param dataAplicacao - Data da aplicação inicial
 * @param dataResgate - Data do resgate
 * @param tipoInvestimento - Tipo do investimento
 * @returns Alíquota de IR (0-22.5%)
 */
export function calcularAliquotaIR(
  dataAplicacao: Date,
  dataResgate: Date,
  tipoInvestimento: TipoInvestimento
): number {
  // Investimentos isentos de IR
  const tiposIsentos: TipoInvestimento[] = ['lci', 'lca', 'poupanca'];
  if (tiposIsentos.includes(tipoInvestimento)) {
    return 0;
  }

  // Calcula dias entre datas
  const umDiaEmMs = 24 * 60 * 60 * 1000;
  const dias = Math.floor((dataResgate.getTime() - dataAplicacao.getTime()) / umDiaEmMs);

  // Tabela regressiva de IR
  if (dias <= 180) {
    return 22.5;
  }
  if (dias <= 360) {
    return 20;
  }
  if (dias <= 720) {
    return 17.5;
  }
  return 15;
}

/**
 * Calcula IR sobre rendimento
 * @param rendimento - Valor do rendimento
 * @param aliquota - Alíquota de IR (0-22.5%)
 * @returns Valor de IR a pagar
 */
export function calcularIR(rendimento: number, aliquota: number): number {
  if (rendimento <= 0) {
    return 0;
  }
  return (rendimento * aliquota) / 100;
}

/**
 * Calcula valor líquido após IR
 * @param valorBruto - Valor bruto do resgate
 * @param valorAplicado - Valor aplicado (não tributa principal)
 * @param aliquota - Alíquota de IR
 * @returns Valor líquido após IR
 */
export function calcularValorLiquido(
  valorBruto: number,
  valorAplicado: number,
  aliquota: number
): number {
  const rendimento = Math.max(0, valorBruto - valorAplicado);
  const ir = calcularIR(rendimento, aliquota);
  return valorBruto - ir;
}

/**
 * Calcula rentabilidade anualizada (CAGR)
 * @param valorInicial - Valor inicial investido
 * @param valorFinal - Valor final do investimento
 * @param dias - Número de dias decorridos
 * @returns Rentabilidade anualizada em %
 */
export function calcularRentabilidadeAnualizada(
  valorInicial: number,
  valorFinal: number,
  dias: number
): number {
  if (valorInicial === 0 || dias === 0) {
    return 0;
  }

  const anos = dias / 365;
  const cagr = (valorFinal / valorInicial) ** (1 / anos) - 1;
  return cagr * 100;
}

/**
 * Projeta valor futuro com taxa de rendimento
 * @param valorAtual - Valor atual do investimento
 * @param taxaAnual - Taxa de rendimento anual (%)
 * @param meses - Número de meses para projetar
 * @returns Valor projetado futuro
 */
export function projetarValorFuturo(valorAtual: number, taxaAnual: number, meses: number): number {
  const anos = meses / 12;
  const taxaDecimal = taxaAnual / 100;
  return valorAtual * (1 + taxaDecimal) ** anos;
}
