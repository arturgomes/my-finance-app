/**
 * Tipos de metas financeiras
 */
export type TipoMeta =
  | 'economizar' // Acumular dinheiro para compra
  | 'investir' // Acumular patrimônio via investimentos
  | 'reserva_emergencia' // Fundo de emergência
  | 'aposentadoria' // Aposentadoria
  | 'outro'; // Outros objetivos

/**
 * Status de uma meta
 */
export type StatusMeta = 'em_andamento' | 'concluida' | 'cancelada';

/**
 * Fonte de contribuição para uma meta
 */
export type FonteContribuicao = {
  tipo: 'transacao' | 'investimento';
  id: string;
  descricao: string;
  valor: number;
  data: string; // ISO string para serialização JSON
};

/**
 * Progresso de uma meta (calculado dinamicamente)
 */
export type ProgressoMeta = {
  percentual: number;
  valorAtual: number;
  valorAlvo: number;
  valorRestante: number;
  projecaoConclusao?: string;
  fontes: {
    transacoes: number;
    investimentos: number;
    total: number;
  };
  contribuicoes: FonteContribuicao[];
};

/**
 * DTO para criar/atualizar meta
 */
export type CreateMetaDTO = {
  descricao: string;
  valorAlvo: number;
  dataInicio: string; // ISO string
  dataAlvo: string; // ISO string
  tipoMeta: TipoMeta;
  observacoes?: string;
};

/**
 * DTO para resposta de meta (com progresso)
 */
export type MetaResponseDTO = {
  id: string;
  descricao: string;
  valorAlvo: number;
  dataInicio: string;
  dataAlvo: string;
  dataConclusao?: string;
  tipoMeta: TipoMeta;
  status: StatusMeta;
  observacoes?: string;
  progresso: ProgressoMeta;
  createdAt: string;
  updatedAt: string;
};
