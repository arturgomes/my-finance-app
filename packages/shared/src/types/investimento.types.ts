/**
 * Tipos de investimentos financeiros suportados
 */
export type TipoInvestimento =
  | 'cdb' // Certificado de Depósito Bancário
  | 'lci' // Letra de Crédito Imobiliário
  | 'lca' // Letra de Crédito do Agronegócio
  | 'tesouro_direto' // Tesouro Selic, IPCA+, Prefixado
  | 'fundos_investimento' // Fundos de Renda Fixa, Multimercado, etc.
  | 'acoes' // Ações na Bolsa de Valores
  | 'fiis' // Fundos Imobiliários
  | 'cri_cra' // Certificados de Recebíveis Imobiliários/Agronegócio
  | 'debentures' // Títulos de dívida corporativa
  | 'poupanca' // Caderneta de Poupança
  | 'previdencia_privada' // PGBL, VGBL
  | 'outro'; // Outros tipos

/**
 * Perfil de risco do investimento
 */
export type PerfilRisco = 'conservador' | 'moderado' | 'arrojado';

/**
 * Indexador de rentabilidade
 */
export type Indexador = 'prefixado' | 'cdi' | 'ipca' | 'selic' | 'igpm';

/**
 * Liquidez do investimento
 */
export type LiquidezInvestimento = 'imediata' | 'd1' | 'd30' | 'vencimento';

/**
 * Status do investimento
 */
export type StatusInvestimento = 'ativo' | 'resgatado' | 'vencido';

/**
 * Tipo de rendimento
 */
export type TipoRendimento =
  | 'juros' // Juros periódicos
  | 'dividendos' // Dividendos de ações
  | 'valorizacao' // Valorização de capital
  | 'aluguel' // Rendimento de FIIs
  | 'outro';

/**
 * Tipo de resgate
 */
export type TipoResgate = 'parcial' | 'total';

/**
 * Fonte de atualização do valor
 */
export type FonteAtualizacao = 'manual' | 'automatica' | 'importacao';

/**
 * Registro de aporte adicional
 */
export type Aporte = {
  _id: string;
  valor: number;
  data: string; // ISO string
  observacoes?: string;
};

/**
 * Registro de resgate (parcial ou total)
 */
export type Resgate = {
  _id: string;
  data: string; // ISO string
  valorBruto: number;
  valorLiquido: number;
  impostoRetido: number;
  tipo: TipoResgate;
  contaDestinoId?: string;
  observacoes?: string;
};

/**
 * Registro de rendimento
 */
export type Rendimento = {
  _id: string;
  data: string; // ISO string
  valor: number;
  tipo: TipoRendimento;
  fonte: FonteAtualizacao;
  observacoes?: string;
};

/**
 * Métricas calculadas do investimento
 */
export type MetricasInvestimento = {
  rentabilidade: number; // Percentual de retorno
  ganhoPerda: number; // Valor absoluto de ganho/perda
  totalAportes: number; // Soma de todos os aportes (inicial + adicionais)
  totalRendimentos: number; // Soma de todos os rendimentos
  totalResgates: number; // Soma de todos os resgates
  diasInvestido: number; // Dias desde aplicação
  rentabilidadeAnualizada?: number; // Rentabilidade projetada para 12 meses
};

/**
 * DTO para criar investimento
 */
export type CreateInvestimentoDTO = {
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: string; // ISO string
  dataVencimento?: string; // ISO string (opcional para investimentos sem vencimento)
  taxaRendimento?: number; // Percentual ao ano (ex: 12.5 para 12,5% a.a.)
  indexador?: Indexador; // Indexador de rentabilidade
  liquidez: LiquidezInvestimento;
  instituicao?: string; // Nome do banco/corretora
  contaId?: string; // Conta de onde saiu o dinheiro (opcional)
  metaId?: string; // Meta vinculada (opcional)
  observacoes?: string;
};

/**
 * DTO para atualizar investimento
 */
export type UpdateInvestimentoDTO = {
  descricao?: string;
  valorAtual?: number;
  dataVencimento?: string;
  taxaRendimento?: number;
  liquidez?: LiquidezInvestimento;
  instituicao?: string;
  metaId?: string;
  observacoes?: string;
  status?: StatusInvestimento;
};

/**
 * DTO para registrar aporte
 */
export type RegistrarAporteDTO = {
  valor: number;
  data?: string; // ISO string (default: hoje)
  contaId?: string; // Conta de origem
  observacoes?: string;
};

/**
 * DTO para registrar resgate
 */
export type RegistrarResgateDTO = {
  data: string; // ISO string
  valorBruto: number;
  tipo: TipoResgate;
  contaDestinoId?: string; // Conta para onde vai o dinheiro
  observacoes?: string;
};

/**
 * DTO para registrar rendimento
 */
export type RegistrarRendimentoDTO = {
  data: string; // ISO string
  valor: number;
  tipo: TipoRendimento;
  fonte?: FonteAtualizacao; // Default: 'manual'
  observacoes?: string;
};

/**
 * Resposta da API com investimento completo
 */
export type InvestimentoResponseDTO = {
  id: string;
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
  instituicao?: string;
  status: StatusInvestimento;
  contaId?: string;
  metaId?: string;
  transacaoInicialId?: string;
  aportes: Aporte[];
  resgates: Resgate[];
  rendimentos: Rendimento[];
  observacoes?: string;
  metricas: MetricasInvestimento;
  createdAt: string;
  updatedAt: string;
};

/**
 * Alias para InvestimentoResponseDTO
 */
export type Investimento = InvestimentoResponseDTO;

/**
 * Filtros para listagem de investimentos
 */
export type InvestimentoFilters = {
  status?: StatusInvestimento;
  tipoInvestimento?: TipoInvestimento;
  perfilRisco?: PerfilRisco;
};

/**
 * Request para criar investimento (frontend)
 */
export type CreateInvestimentoRequest = CreateInvestimentoDTO;
