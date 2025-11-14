// EmprestimoCard Types - Domain Component

export type StatusEmprestimo = 'ativo' | 'quitado' | 'atrasado';

export type Emprestimo = {
  _id: string;
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: string;
  dataFim: string;
  numeroParcelas: number;
  valorParcela: number;
  status: StatusEmprestimo;
  observacoes?: string;
  usuarioId: string;
  createdAt: string;
  updatedAt: string;
};

export type EmprestimoCardContextValue = {
  emprestimo: Emprestimo;
};

export type EmprestimoCardRootProps = {
  emprestimo: Emprestimo;
  children: React.ReactNode;
  className?: string;
};

export type EmprestimoCardHeaderProps = {
  children: React.ReactNode;
  className?: string;
};

export type EmprestimoCardBodyProps = {
  children: React.ReactNode;
  className?: string;
};

export type EmprestimoCardFooterProps = {
  children: React.ReactNode;
  className?: string;
};

export type EmprestimoCardTitleProps = {
  className?: string;
};

export type EmprestimoCardBadgeProps = {
  className?: string;
};

export type EmprestimoCardDetailsProps = {
  className?: string;
};

export type EmprestimoCardActionsProps = {
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onViewParcelas?: (id: string) => void;
  isDeleting?: boolean;
  className?: string;
};
