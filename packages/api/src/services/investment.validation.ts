import type {
  CreateInvestimentoDTO,
  RegistrarAporteDTO,
  RegistrarRendimentoDTO,
  RegistrarResgateDTO,
  UpdateInvestimentoDTO,
} from './investimentos.service';

export type ValidationErrors = Record<string, string>;

/**
 * Valida se valor é positivo (> 0)
 */
export function validarValorPositivo(valor: number): boolean {
  return valor > 0;
}

/**
 * Valida se string é uma data ISO válida
 */
export function validarData(data: string): boolean {
  if (!data) {
    return false;
  }

  // Valida formato ISO básico
  const isoRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;
  if (!isoRegex.test(data)) {
    return false;
  }

  const date = new Date(data);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  // Verifica se a data não foi ajustada (ex: 2024-02-30 vira 2024-03-01)
  const [datePart] = data.split('T');
  const [year, month, day] = datePart.split('-').map(Number);

  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/**
 * Valida se data é futura
 */
export function validarDataFutura(data: string): boolean {
  const date = new Date(data);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return date > hoje;
}

/**
 * Valida se data de vencimento é posterior à data de aplicação
 */
export function validarDataAplicacaoVencimento(
  dataAplicacao: string,
  dataVencimento: string
): boolean {
  const aplicacao = new Date(dataAplicacao);
  const vencimento = new Date(dataVencimento);
  return vencimento > aplicacao;
}

/**
 * Converte Date para string ISO, retornando undefined se inválido
 */
function toISOStringSafe(date: Date): string | undefined {
  try {
    return date.toISOString();
  } catch {
    return undefined;
  }
}

/**
 * Valida datas de aplicação e vencimento para criação
 */
function validarDatasCreate(
  dataAplicacao: Date,
  dataVencimento?: Date
): { dataAplicacao?: string; dataVencimento?: string } {
  const errors: { dataAplicacao?: string; dataVencimento?: string } = {};

  const dataAplicacaoStr = toISOStringSafe(dataAplicacao);
  if (!dataAplicacaoStr || !validarData(dataAplicacaoStr)) {
    errors.dataAplicacao = 'Data de aplicação inválida';
  }

  const dataVencimentoStr = dataVencimento ? toISOStringSafe(dataVencimento) : undefined;
  if (dataVencimento && !dataVencimentoStr) {
    errors.dataVencimento = 'Data de vencimento inválida';
  }

  if (dataAplicacaoStr && dataVencimentoStr) {
    const vencimentoError = validarDataVencimentoCreate(dataAplicacaoStr, dataVencimentoStr);
    if (vencimentoError) {
      errors.dataVencimento = vencimentoError;
    }
  }

  return errors;
}

/**
 * Valida taxa de rendimento (0-1000%)
 */
export function validarTaxaRendimento(taxa: number): boolean {
  return taxa >= 0 && taxa <= 1000;
}

/**
 * Valida se valor de resgate não excede valor atual
 */
export function validarResgateValores(valorBruto: number, valorAtual: number): boolean {
  return valorBruto <= valorAtual;
}

function validarDataVencimentoCreate(
  dataAplicacao: string,
  dataVencimento: string | undefined
): string | undefined {
  if (!dataVencimento) {
    return undefined;
  }
  if (!validarData(dataVencimento)) {
    return 'Data de vencimento inválida';
  }
  if (!validarDataAplicacaoVencimento(dataAplicacao, dataVencimento)) {
    return 'Data de vencimento deve ser posterior à data de aplicação';
  }
  return undefined;
}

/**
 * Valida DTO de criação de investimento
 */
export function validarCreateInvestimento(dto: CreateInvestimentoDTO): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!dto.descricao || dto.descricao.trim().length === 0) {
    errors.descricao = 'Descrição é obrigatória';
  }

  if (!validarValorPositivo(dto.valorAplicado)) {
    errors.valorAplicado = 'Valor aplicado deve ser positivo';
  }

  if (!validarValorPositivo(dto.valorAtual)) {
    errors.valorAtual = 'Valor atual deve ser positivo';
  }

  const dataErrors = validarDatasCreate(dto.dataAplicacao, dto.dataVencimento);
  Object.assign(errors, dataErrors);

  if (dto.taxaRendimento !== undefined && !validarTaxaRendimento(dto.taxaRendimento)) {
    errors.taxaRendimento = 'Taxa de rendimento deve estar entre 0% e 1000%';
  }

  return errors;
}

/**
 * Valida DTO de atualização de investimento
 */
export function validarUpdateInvestimento(dto: UpdateInvestimentoDTO): ValidationErrors {
  const errors: ValidationErrors = {};

  if (dto.descricao !== undefined && dto.descricao.trim().length === 0) {
    errors.descricao = 'Descrição não pode ser vazia';
  }

  if (dto.valorAtual !== undefined && !validarValorPositivo(dto.valorAtual)) {
    errors.valorAtual = 'Valor atual deve ser positivo';
  }

  if (dto.taxaRendimento !== undefined && !validarTaxaRendimento(dto.taxaRendimento)) {
    errors.taxaRendimento = 'Taxa de rendimento deve estar entre 0% e 1000%';
  }

  if (dto.dataVencimento !== undefined) {
    const dataVencimentoStr = toISOStringSafe(dto.dataVencimento);
    if (!dataVencimentoStr || !validarData(dataVencimentoStr)) {
      errors.dataVencimento = 'Data de vencimento inválida';
    }
  }

  return errors;
}

/**
 * Valida DTO de registro de aporte
 */
export function validarRegistrarAporte(dto: RegistrarAporteDTO): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!validarValorPositivo(dto.valor)) {
    errors.valor = 'Valor do aporte deve ser positivo';
  }

  if (dto.data) {
    const dataStr = dto.data instanceof Date ? toISOStringSafe(dto.data) : dto.data;
    if (!dataStr || !validarData(dataStr)) {
      errors.data = 'Data inválida';
    }
  }

  return errors;
}

/**
 * Valida data de resgate contra data de aplicação
 */
function validarDataResgate(
  dataResgate: Date | string,
  dataAplicacao: Date | string
): string | undefined {
  const dataStr = dataResgate instanceof Date ? toISOStringSafe(dataResgate) : dataResgate;
  if (!dataStr || !validarData(dataStr)) {
    return 'Data inválida';
  }

  const resgate = new Date(dataResgate);
  const hoje = new Date();
  hoje.setHours(23, 59, 59, 999);

  if (resgate > hoje) {
    return 'Data do resgate não pode ser futura';
  }

  const aplicacao = typeof dataAplicacao === 'string' ? new Date(dataAplicacao) : dataAplicacao;

  if (resgate <= aplicacao) {
    return 'Data do resgate deve ser posterior à data de aplicação';
  }

  return undefined;
}

/**
 * Valida DTO de registro de resgate
 */
export function validarRegistrarResgate(
  dto: RegistrarResgateDTO,
  investimento: { valorAtual: number; dataAplicacao: Date | string }
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!validarValorPositivo(dto.valorBruto)) {
    errors.valorBruto = 'Valor bruto do resgate deve ser positivo';
  }

  if (!validarResgateValores(dto.valorBruto, investimento.valorAtual)) {
    errors.valorBruto = 'Valor do resgate não pode exceder o valor atual do investimento';
  }

  const dataError = validarDataResgate(dto.data, investimento.dataAplicacao);
  if (dataError) {
    errors.data = dataError;
  }

  return errors;
}

/**
 * Valida DTO de registro de rendimento
 */
export function validarRegistrarRendimento(dto: RegistrarRendimentoDTO): ValidationErrors {
  const errors: ValidationErrors = {};

  // Allow negative values for losses (desvalorização)
  if (dto.valor === 0 || dto.valor === undefined || dto.valor === null) {
    errors.valor = 'Valor do rendimento é obrigatório e não pode ser zero';
  }

  const dataStr = dto.data instanceof Date ? toISOStringSafe(dto.data) : dto.data;
  if (dataStr && validarData(dataStr)) {
    const dataRendimento = new Date(dto.data);
    const hoje = new Date();
    hoje.setHours(23, 59, 59, 999);

    if (dataRendimento > hoje) {
      errors.data = 'Data do rendimento não pode ser futura';
    }
  } else {
    errors.data = 'Data inválida';
  }

  return errors;
}
