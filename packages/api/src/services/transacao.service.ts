import type { MeioPagamento, TipoTransacao } from '@my-billings/shared';
import type {
  CartaoId,
  CategoriaId,
  ContaId,
  TransacaoId,
  UsuarioId,
} from '../models/types/branded-ids';

export type MeioPagamentoRules = {
  requiresConta: boolean;
  requiresCartao: boolean;
  statusInicial: 'pendente' | 'efetivada';
  suportaParcelas: boolean;
  validaTipo?: TipoTransacao[];
};

const MEIO_PAGAMENTO_RULES: Record<MeioPagamento, MeioPagamentoRules> = {
  dinheiro: {
    requiresConta: false,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
  },
  pix: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
  },
  cartao: {
    requiresConta: false,
    requiresCartao: true,
    statusInicial: 'pendente',
    suportaParcelas: true,
  },
  debito_conta: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
  },
  saque: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'efetivada',
    suportaParcelas: false,
    validaTipo: ['despesa'],
  },
  ted_doc: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'pendente',
    suportaParcelas: false,
  },
  boleto: {
    requiresConta: true,
    requiresCartao: false,
    statusInicial: 'pendente',
    suportaParcelas: false,
  },
};

export type ValidationError = {
  field: string;
  message: string;
};

export type ValidationResult = {
  valid: boolean;
  errors: ValidationError[];
};

export type CreateTransacaoInput = {
  descricao: string;
  valor: number;
  data: Date;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: CategoriaId;
  contaId?: ContaId;
  cartaoId?: CartaoId;
  contaDestinoId?: ContaId;
  usuarioId: UsuarioId;
  recorrente: boolean;
  parcelada: boolean;
  numeroParcelas?: number;
  tags?: string[];
  observacoes?: string;
};

export function validateValor(valor: number): ValidationResult {
  if (valor <= 0) {
    return {
      valid: false,
      errors: [{ field: 'valor', message: 'Valor deve ser maior que zero' }],
    };
  }

  if (valor < 0.01) {
    return {
      valid: false,
      errors: [{ field: 'valor', message: 'Valor mínimo é 0.01' }],
    };
  }

  return { valid: true, errors: [] };
}

export function validateDescricao(descricao: string): ValidationResult {
  const trimmed = descricao.trim();

  if (trimmed.length < 2) {
    return {
      valid: false,
      errors: [{ field: 'descricao', message: 'Descrição deve ter pelo menos 2 caracteres' }],
    };
  }

  if (trimmed.length > 200) {
    return {
      valid: false,
      errors: [{ field: 'descricao', message: 'Descrição deve ter no máximo 200 caracteres' }],
    };
  }

  return { valid: true, errors: [] };
}

export function validateParcelas(numeroParcelas: number): ValidationResult {
  if (numeroParcelas < 2) {
    return {
      valid: false,
      errors: [{ field: 'numeroParcelas', message: 'Número de parcelas deve ser no mínimo 2' }],
    };
  }

  if (numeroParcelas > 120) {
    return {
      valid: false,
      errors: [{ field: 'numeroParcelas', message: 'Número de parcelas deve ser no máximo 120' }],
    };
  }

  return { valid: true, errors: [] };
}

export function validateMeioPagamento(input: CreateTransacaoInput): ValidationResult {
  const errors: ValidationError[] = [];
  const rules = MEIO_PAGAMENTO_RULES[input.meioPagamento];

  if (!rules) {
    return {
      valid: false,
      errors: [{ field: 'meioPagamento', message: 'Meio de pagamento inválido' }],
    };
  }

  if (rules.requiresConta && !input.contaId) {
    errors.push({
      field: 'contaId',
      message: `Meio de pagamento '${input.meioPagamento}' requer uma conta`,
    });
  }

  if (rules.requiresCartao && !input.cartaoId) {
    errors.push({
      field: 'cartaoId',
      message: `Meio de pagamento '${input.meioPagamento}' requer um cartão`,
    });
  }

  if (!rules.requiresConta && input.contaId) {
    errors.push({
      field: 'contaId',
      message: `Meio de pagamento '${input.meioPagamento}' não deve ter conta`,
    });
  }

  if (!rules.requiresCartao && input.cartaoId) {
    errors.push({
      field: 'cartaoId',
      message: `Meio de pagamento '${input.meioPagamento}' não deve ter cartão`,
    });
  }

  if (rules.validaTipo && !rules.validaTipo.includes(input.tipo)) {
    errors.push({
      field: 'tipo',
      message: `Meio de pagamento '${input.meioPagamento}' só aceita tipo: ${rules.validaTipo.join(', ')}`,
    });
  }

  if (input.parcelada && !rules.suportaParcelas) {
    errors.push({
      field: 'parcelada',
      message: `Meio de pagamento '${input.meioPagamento}' não suporta parcelamento`,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateTransferencia(
  contaOrigemId?: ContaId,
  contaDestinoId?: ContaId
): ValidationResult {
  if (!contaOrigemId) {
    return {
      valid: false,
      errors: [{ field: 'contaId', message: 'Transferência requer conta de origem' }],
    };
  }

  if (!contaDestinoId) {
    return {
      valid: false,
      errors: [{ field: 'contaDestinoId', message: 'Transferência requer conta de destino' }],
    };
  }

  if (contaOrigemId.toString() === contaDestinoId.toString()) {
    return {
      valid: false,
      errors: [
        { field: 'contaDestinoId', message: 'Conta de origem e destino não podem ser iguais' },
      ],
    };
  }

  return { valid: true, errors: [] };
}

export function validateTransacao(input: CreateTransacaoInput): ValidationResult {
  const errors: ValidationError[] = [];

  const valorResult = validateValor(input.valor);
  if (!valorResult.valid) {
    errors.push(...valorResult.errors);
  }

  const descricaoResult = validateDescricao(input.descricao);
  if (!descricaoResult.valid) {
    errors.push(...descricaoResult.errors);
  }

  const meioPagamentoResult = validateMeioPagamento(input);
  if (!meioPagamentoResult.valid) {
    errors.push(...meioPagamentoResult.errors);
  }

  if (input.tipo === 'transferencia') {
    const transferenciaResult = validateTransferencia(input.contaId, input.contaDestinoId);
    if (!transferenciaResult.valid) {
      errors.push(...transferenciaResult.errors);
    }
  }

  if (input.parcelada && input.numeroParcelas) {
    const parcelasResult = validateParcelas(input.numeroParcelas);
    if (!parcelasResult.valid) {
      errors.push(...parcelasResult.errors);
    }
  }

  if (input.parcelada && !input.numeroParcelas) {
    errors.push({
      field: 'numeroParcelas',
      message: 'Transação parcelada requer número de parcelas',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function getStatusInicial(meioPagamento: MeioPagamento): 'pendente' | 'efetivada' {
  return MEIO_PAGAMENTO_RULES[meioPagamento].statusInicial;
}

export type ParcelaData = {
  numero: number;
  valor: number;
  dataVencimento: Date;
  transacaoId: TransacaoId;
};

export function calculateParcelas(
  transacaoId: TransacaoId,
  valorTotal: number,
  numeroParcelas: number,
  dataInicial: Date
): ParcelaData[] {
  const valorParcela = Math.round((valorTotal / numeroParcelas) * 100) / 100;
  const resto = Math.round((valorTotal - valorParcela * numeroParcelas) * 100) / 100;

  return Array.from({ length: numeroParcelas }, (_, index) => {
    const numero = index + 1;
    const valor = numero === 1 ? valorParcela + resto : valorParcela;

    const dataVencimento = new Date(dataInicial);
    dataVencimento.setMonth(dataVencimento.getMonth() + index);

    return {
      numero,
      valor,
      dataVencimento,
      transacaoId,
    };
  });
}

export type RecorrenciaData = {
  descricao: string;
  valor: number;
  data: Date;
  tipo: TipoTransacao;
  meioPagamento: MeioPagamento;
  categoriaId: CategoriaId;
  contaId?: ContaId;
  cartaoId?: CartaoId;
  usuarioId: UsuarioId;
};

export function generateRecorrencias(
  input: CreateTransacaoInput,
  meses: number
): RecorrenciaData[] {
  return Array.from({ length: meses }, (_, index) => {
    const data = new Date(input.data);
    data.setMonth(data.getMonth() + index);

    return {
      descricao: input.descricao,
      valor: input.valor,
      data,
      tipo: input.tipo,
      meioPagamento: input.meioPagamento,
      categoriaId: input.categoriaId,
      contaId: input.contaId,
      cartaoId: input.cartaoId,
      usuarioId: input.usuarioId,
    };
  });
}
