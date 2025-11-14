/**
 * Analytics Types
 * Shared type definitions for dashboard analytics features
 */

/**
 * Spending trend data point for time-series visualization
 */
export type TrendDataPoint = {
  /** Month in YYYY-MM format */
  month: string;
  /** Total income for the month */
  receitas: number;
  /** Total expenses for the month */
  despesas: number;
  /** Net balance (receitas - despesas) */
  saldo: number;
};

/**
 * Category distribution for pie/donut charts
 */
export type CategoryDistribution = {
  categoriaId: string;
  categoriaNome: string;
  /** Total amount spent in this category */
  valor: number;
  /** Percentage of total spending */
  percentual: number;
  /** Color for consistent visualization */
  cor: string;
};

/**
 * Cashflow forecast data point
 */
export type ForecastDataPoint = {
  /** Date in ISO format (YYYY-MM-DD) */
  date: string;
  /** Projected balance */
  projetado: number;
  /** Confidence level of projection */
  confianca: 'alta' | 'media' | 'baixa';
  /** Breakdown of projected transactions */
  breakdown?: {
    receitasEsperadas: number;
    despesasEsperadas: number;
  };
};

/**
 * Budget progress item
 */
export type BudgetProgressItem = {
  orcamentoId: string;
  categoria: string;
  categoriaId: string;
  /** Budget limit */
  limite: number;
  /** Amount spent */
  gasto: number;
  /** Percentage spent (0-100+) */
  percentual: number;
  /** Visual status indicator */
  status: 'ok' | 'warning' | 'danger';
  /** Remaining amount (negative if over budget) */
  restante: number;
};

/**
 * Net worth historical data point
 */
export type NetWorthDataPoint = {
  /** Month in YYYY-MM format */
  month: string;
  /** Net worth value (assets - liabilities) */
  valor: number;
  /** Optional breakdown */
  breakdown?: {
    totalContas: number;
    totalCartoes: number;
    totalEmprestimos: number;
  };
};

/**
 * Smart insight generated from financial data
 */
export type Insight = {
  id: string;
  /** Type of insight */
  tipo: 'spending' | 'saving' | 'budget' | 'goal' | 'trend';
  /** Severity/importance level */
  severidade: 'info' | 'warning' | 'success' | 'danger';
  /** Short title */
  titulo: string;
  /** Detailed description */
  descricao: string;
  /** Optional call-to-action */
  acao?: {
    label: string;
    link?: string;
  };
  /** Timestamp when insight was generated */
  geradoEm: string;
};

/**
 * Month-over-month and year-over-year comparisons
 */
export type SpendingComparison = {
  mesAtual: number;
  mesAnterior: number;
  variacao: number;
  percentualVariacao: number;
  tendencia: 'aumento' | 'reducao' | 'estavel';
};

/**
 * API Response envelope for analytics endpoints
 */
export type AnalyticsResponse<T> = {
  success: boolean;
  data: T;
  meta?: {
    generatedAt: string;
    periodo?: {
      inicio: string;
      fim: string;
    };
  };
};

/**
 * Query parameters for trends endpoint
 */
export type TrendsQueryParams = {
  months?: 3 | 6 | 12;
};

/**
 * Query parameters for category distribution
 */
export type CategoryDistributionQueryParams = {
  mes?: number;
  ano?: number;
};

/**
 * Query parameters for cashflow forecast
 */
export type ForecastQueryParams = {
  days?: 7 | 15 | 30;
};

/**
 * Query parameters for net worth history
 */
export type NetWorthQueryParams = {
  months?: 6 | 12;
};
