export type Categoria = {
  id: string;
  nome: string;
  descricao: string;
  usuarioId?: string;
  padrao: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateCategoriaRequest = {
  nome: string;
  descricao: string;
};

export type UpdateCategoriaRequest = Partial<CreateCategoriaRequest>;

export type ListCategoriasResponse = {
  success: boolean;
  data: Categoria[];
  total: number;
};

export type GetCategoriaResponse = {
  success: boolean;
  data: Categoria;
};

export type CreateCategoriaResponse = {
  success: boolean;
  message: string;
  data: Categoria;
};

export type UpdateCategoriaResponse = {
  success: boolean;
  message: string;
  data: Categoria;
};

export type DeleteCategoriaResponse = {
  success: boolean;
  message: string;
};

export type CategoriaErrorResponse = {
  error: string;
  details?: string;
};

export const CATEGORIAS_PADRAO_NOMES = [
  'Alimentação',
  'Casa/Decoração',
  'E-commerce',
  'E-commerce/Supermercado',
  'Educação/Serviços',
  'Encargos/Taxas',
  'Moradia/Casa',
  'Não Categorizado',
  'Pagamento',
  'Saúde',
  'Serviços Digitais',
  'Serviços/Comunicação',
  'Serviços/Diversos',
  'Seguros',
  'Supermercado',
  'Veículos/Combustível',
  'Veículos/Outros',
  'Vestuário/Beleza',
] as const;
