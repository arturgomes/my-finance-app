export type TipoCorrespondencia = 'contém' | 'exato' | 'regex';

export type RegraCategorizacao = {
  id: string;
  usuarioId: string;
  padrao: string;
  categoriaId: string;
  prioridade: number;
  ativo: boolean;
  tipoCorrespondencia: TipoCorrespondencia;
  observacoes?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateRegraCategorizacaoRequest = {
  padrao: string;
  categoriaId: string;
  prioridade?: number;
  ativo?: boolean;
  tipoCorrespondencia?: TipoCorrespondencia;
  observacoes?: string;
};

export type UpdateRegraCategorizacaoRequest = Partial<{
  padrao: string;
  categoriaId: string;
  prioridade: number;
  ativo: boolean;
  tipoCorrespondencia: TipoCorrespondencia;
  observacoes: string;
}>;

export type RuleFilters = {
  ativo?: boolean;
  categoriaId?: string;
};

export type ListRegrasCategorizacaoResponse = {
  success: boolean;
  data: RegraCategorizacao[];
  total: number;
};

export type GetRegraCategorizacaoResponse = {
  success: boolean;
  data: RegraCategorizacao;
};

export type CreateRegraCategorizacaoResponse = {
  success: boolean;
  message: string;
  data: {
    regraId: string;
  };
};

export type UpdateRegraCategorizacaoResponse = {
  success: boolean;
  message: string;
};

export type DeleteRegraCategorizacaoResponse = {
  success: boolean;
  message: string;
};
