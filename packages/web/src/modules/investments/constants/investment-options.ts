import type {
  Indexador,
  LiquidezInvestimento,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
  TipoRendimento,
} from '@my-billings/shared';

export const TIPO_INVESTIMENTO_OPTIONS: Array<{ value: TipoInvestimento; label: string }> = [
  { value: 'cdb', label: 'CDB - Certificado de Depósito Bancário' },
  { value: 'lci', label: 'LCI - Letra de Crédito Imobiliário' },
  { value: 'lca', label: 'LCA - Letra de Crédito do Agronegócio' },
  { value: 'tesouro_direto', label: 'Tesouro Direto' },
  { value: 'fundos_investimento', label: 'Fundos de Investimento' },
  { value: 'acoes', label: 'Ações' },
  { value: 'fiis', label: 'FIIs - Fundos Imobiliários' },
  { value: 'cri_cra', label: 'CRI/CRA - Certificados de Recebíveis' },
  { value: 'debentures', label: 'Debêntures' },
  { value: 'poupanca', label: 'Poupança' },
  { value: 'previdencia_privada', label: 'Previdência Privada' },
  { value: 'outro', label: 'Outro' },
];

export const PERFIL_RISCO_OPTIONS: Array<{ value: PerfilRisco; label: string }> = [
  { value: 'conservador', label: 'Conservador' },
  { value: 'moderado', label: 'Moderado' },
  { value: 'arrojado', label: 'Arrojado' },
];

export const INDEXADOR_OPTIONS: Array<{ value: Indexador; label: string }> = [
  { value: 'prefixado', label: 'Prefixado' },
  { value: 'cdi', label: 'CDI' },
  { value: 'ipca', label: 'IPCA' },
  { value: 'selic', label: 'SELIC' },
  { value: 'igpm', label: 'IGP-M' },
];

export const LIQUIDEZ_OPTIONS: Array<{ value: LiquidezInvestimento; label: string }> = [
  { value: 'imediata', label: 'Imediata (D+0)' },
  { value: 'd1', label: 'D+1' },
  { value: 'd30', label: 'D+30' },
  { value: 'vencimento', label: 'Apenas no Vencimento' },
];

export const STATUS_INVESTIMENTO_OPTIONS: Array<{ value: StatusInvestimento; label: string }> = [
  { value: 'ativo', label: 'Ativo' },
  { value: 'resgatado', label: 'Resgatado' },
  { value: 'vencido', label: 'Vencido' },
];

export const TIPO_RENDIMENTO_OPTIONS: Array<{ value: TipoRendimento; label: string }> = [
  { value: 'juros', label: 'Juros' },
  { value: 'dividendos', label: 'Dividendos' },
  { value: 'valorizacao', label: 'Valorização' },
  { value: 'aluguel', label: 'Aluguel (FIIs)' },
  { value: 'outro', label: 'Outro' },
];
