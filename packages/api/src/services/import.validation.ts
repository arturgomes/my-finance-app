import crypto from 'node:crypto';
import type {
  BankStatementImportSchema,
  BoletoImportSchema,
  CreditCardImportSchema,
} from '@my-billings/shared';
import { TransacaoModel } from '../models/transacao.model';
import type { UsuarioId } from '../models/types/branded-ids';

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

type TransactionForDuplicate = {
  data: string;
  descricao: string;
  valor: number;
};

const MAX_JSON_DEPTH = 10;
const MAX_TRANSACTIONS = 50000;

export const calculateTransactionHash = (
  data: string,
  descricao: string,
  valor: number
): string => {
  const normalized = `${data}|${descricao.toLowerCase().trim()}|${valor.toFixed(2)}`;
  return crypto.createHash('sha256').update(normalized).digest('hex');
};

export const validateJsonDepth = (obj: unknown, currentDepth = 0): boolean => {
  if (currentDepth > MAX_JSON_DEPTH) {
    return false;
  }

  if (obj === null || typeof obj !== 'object') {
    return true;
  }

  if (Array.isArray(obj)) {
    return obj.every((item) => validateJsonDepth(item, currentDepth + 1));
  }

  return Object.values(obj).every((value) => validateJsonDepth(value, currentDepth + 1));
};

export const validateCreditCardImport = (
  data: unknown
): ValidationResult & { data?: CreditCardImportSchema } => {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Dados inválidos: esperado um objeto'] };
  }

  const input = data as Record<string, unknown>;

  if (!input.cartao || typeof input.cartao !== 'object') {
    errors.push('Campo obrigatório ausente: cartao');
  } else {
    const cartao = input.cartao as Record<string, unknown>;

    if (!cartao.bandeira || typeof cartao.bandeira !== 'string') {
      errors.push('Campo obrigatório ausente: cartao.bandeira');
    } else if (
      !['visa', 'mastercard', 'elo', 'amex', 'hipercard', 'outro'].includes(cartao.bandeira)
    ) {
      errors.push(`Bandeira inválida: ${cartao.bandeira}`);
    }

    if (!cartao.ultimosDigitos || typeof cartao.ultimosDigitos !== 'string') {
      errors.push('Campo obrigatório ausente: cartao.ultimosDigitos');
    } else if (!/^\d{4}$/.test(cartao.ultimosDigitos)) {
      errors.push('cartao.ultimosDigitos deve ter exatamente 4 dígitos');
    }

    if (cartao.diaVencimento !== undefined) {
      if (typeof cartao.diaVencimento !== 'number') {
        errors.push('cartao.diaVencimento deve ser um número');
      } else if (cartao.diaVencimento < 1 || cartao.diaVencimento > 31) {
        errors.push('cartao.diaVencimento deve estar entre 1 e 31');
      }
    }

    if (cartao.diaFechamento !== undefined) {
      if (typeof cartao.diaFechamento !== 'number') {
        errors.push('cartao.diaFechamento deve ser um número');
      } else if (cartao.diaFechamento < 1 || cartao.diaFechamento > 31) {
        errors.push('cartao.diaFechamento deve estar entre 1 e 31');
      }
    }
  }

  if (!input.transacoes || !Array.isArray(input.transacoes)) {
    errors.push('Campo obrigatório ausente: transacoes (array)');
  } else {
    if (input.transacoes.length === 0) {
      errors.push('Nenhuma transação encontrada no arquivo');
    }

    if (input.transacoes.length > MAX_TRANSACTIONS) {
      errors.push(`Máximo de ${MAX_TRANSACTIONS} transações por arquivo`);
    }

    for (const [index, transacao] of input.transacoes.entries()) {
      if (!transacao || typeof transacao !== 'object') {
        errors.push(`transacoes[${index}]: esperado um objeto`);
        continue;
      }

      const t = transacao as Record<string, unknown>;

      if (!t.data || typeof t.data !== 'string') {
        errors.push(`transacoes[${index}].data: campo obrigatório ausente`);
      } else if (Number.isNaN(Date.parse(t.data))) {
        errors.push(`transacoes[${index}].data: formato de data inválido (esperado ISO 8601)`);
      } else if (new Date(t.data) > new Date()) {
        errors.push(`transacoes[${index}].data: data futura não permitida`);
      }

      if (!t.descricao || typeof t.descricao !== 'string') {
        errors.push(`transacoes[${index}].descricao: campo obrigatório ausente`);
      } else if (t.descricao.length < 2 || t.descricao.length > 200) {
        errors.push(`transacoes[${index}].descricao: deve ter entre 2 e 200 caracteres`);
      }

      if (t.valor === undefined || typeof t.valor !== 'number') {
        errors.push(`transacoes[${index}].valor: campo obrigatório ausente`);
      } else if (t.valor <= 0) {
        errors.push(`transacoes[${index}].valor: deve ser maior que zero`);
      }

      if (t.parcelada === true) {
        if (!t.numeroParcelas || typeof t.numeroParcelas !== 'number') {
          errors.push(`transacoes[${index}].numeroParcelas: obrigatório quando parcelada é true`);
        } else if (t.numeroParcelas < 2 || t.numeroParcelas > 120) {
          errors.push(`transacoes[${index}].numeroParcelas: deve estar entre 2 e 120`);
        }
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: input as CreditCardImportSchema };
};

export const validateBankStatementImport = (
  data: unknown
): ValidationResult & { data?: BankStatementImportSchema } => {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Dados inválidos: esperado um objeto'] };
  }

  const input = data as Record<string, unknown>;

  if (!input.conta || typeof input.conta !== 'object') {
    errors.push('Campo obrigatório ausente: conta');
  } else {
    const conta = input.conta as Record<string, unknown>;

    if (!conta.banco || typeof conta.banco !== 'string') {
      errors.push('Campo obrigatório ausente: conta.banco');
    }

    if (!conta.numeroConta || typeof conta.numeroConta !== 'string') {
      errors.push('Campo obrigatório ausente: conta.numeroConta');
    }

    if (!conta.tipo || typeof conta.tipo !== 'string') {
      errors.push('Campo obrigatório ausente: conta.tipo');
    } else if (
      !['corrente', 'poupanca', 'investimento', 'dinheiro', 'outro'].includes(conta.tipo)
    ) {
      errors.push(`Tipo de conta inválido: ${conta.tipo}`);
    }
  }

  if (!input.extrato || typeof input.extrato !== 'object') {
    errors.push('Campo obrigatório ausente: extrato');
  } else {
    const extrato = input.extrato as Record<string, unknown>;

    if (!extrato.dataInicio || typeof extrato.dataInicio !== 'string') {
      errors.push('Campo obrigatório ausente: extrato.dataInicio');
    } else if (Number.isNaN(Date.parse(extrato.dataInicio))) {
      errors.push('extrato.dataInicio: formato de data inválido');
    }

    if (!extrato.dataFim || typeof extrato.dataFim !== 'string') {
      errors.push('Campo obrigatório ausente: extrato.dataFim');
    } else if (Number.isNaN(Date.parse(extrato.dataFim))) {
      errors.push('extrato.dataFim: formato de data inválido');
    }

    if (typeof extrato.saldoInicial !== 'number') {
      errors.push('Campo obrigatório ausente: extrato.saldoInicial');
    }

    if (typeof extrato.saldoFinal !== 'number') {
      errors.push('Campo obrigatório ausente: extrato.saldoFinal');
    }
  }

  if (!input.transacoes || !Array.isArray(input.transacoes)) {
    errors.push('Campo obrigatório ausente: transacoes (array)');
  } else {
    if (input.transacoes.length === 0) {
      errors.push('Nenhuma transação encontrada no arquivo');
    }

    if (input.transacoes.length > MAX_TRANSACTIONS) {
      errors.push(`Máximo de ${MAX_TRANSACTIONS} transações por arquivo`);
    }

    for (const [index, transacao] of input.transacoes.entries()) {
      if (!transacao || typeof transacao !== 'object') {
        errors.push(`transacoes[${index}]: esperado um objeto`);
        continue;
      }

      const t = transacao as Record<string, unknown>;

      if (!t.data || typeof t.data !== 'string') {
        errors.push(`transacoes[${index}].data: campo obrigatório ausente`);
      } else if (Number.isNaN(Date.parse(t.data))) {
        errors.push(`transacoes[${index}].data: formato de data inválido`);
      }

      if (!t.descricao || typeof t.descricao !== 'string') {
        errors.push(`transacoes[${index}].descricao: campo obrigatório ausente`);
      }

      if (t.valor === undefined || typeof t.valor !== 'number') {
        errors.push(`transacoes[${index}].valor: campo obrigatório ausente`);
      }

      if (!t.tipo || typeof t.tipo !== 'string') {
        errors.push(`transacoes[${index}].tipo: campo obrigatório ausente`);
      } else if (!['receita', 'despesa', 'transferencia'].includes(t.tipo)) {
        errors.push(`transacoes[${index}].tipo: tipo inválido (${t.tipo})`);
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: input as BankStatementImportSchema };
};

export const validateBoletoImport = (
  data: unknown
): ValidationResult & { data?: BoletoImportSchema } => {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Dados inválidos: esperado um objeto'] };
  }

  const input = data as Record<string, unknown>;

  if (!input.boletos || !Array.isArray(input.boletos)) {
    errors.push('Campo obrigatório ausente: boletos (array)');
  } else {
    if (input.boletos.length === 0) {
      errors.push('Nenhum boleto encontrado no arquivo');
    }

    if (input.boletos.length > MAX_TRANSACTIONS) {
      errors.push(`Máximo de ${MAX_TRANSACTIONS} boletos por arquivo`);
    }

    for (const [index, boleto] of input.boletos.entries()) {
      if (!boleto || typeof boleto !== 'object') {
        errors.push(`boletos[${index}]: esperado um objeto`);
        continue;
      }

      const b = boleto as Record<string, unknown>;

      if (!b.codigoBarras || typeof b.codigoBarras !== 'string') {
        errors.push(`boletos[${index}].codigoBarras: campo obrigatório ausente`);
      } else if (b.codigoBarras.replace(/[\s.]/g, '').length < 44) {
        errors.push(`boletos[${index}].codigoBarras: deve ter pelo menos 44 dígitos`);
      }

      if (b.valor === undefined || typeof b.valor !== 'number') {
        errors.push(`boletos[${index}].valor: campo obrigatório ausente`);
      } else if (b.valor <= 0) {
        errors.push(`boletos[${index}].valor: deve ser maior que zero`);
      }

      if (!b.dataVencimento || typeof b.dataVencimento !== 'string') {
        errors.push(`boletos[${index}].dataVencimento: campo obrigatório ausente`);
      } else if (Number.isNaN(Date.parse(b.dataVencimento))) {
        errors.push(`boletos[${index}].dataVencimento: formato de data inválido`);
      }

      if (!b.descricao || typeof b.descricao !== 'string') {
        errors.push(`boletos[${index}].descricao: campo obrigatório ausente`);
      } else if (b.descricao.length < 2 || b.descricao.length > 200) {
        errors.push(`boletos[${index}].descricao: deve ter entre 2 e 200 caracteres`);
      }

      if (b.dataPagamento) {
        if (typeof b.dataPagamento !== 'string') {
          errors.push(`boletos[${index}].dataPagamento: deve ser uma string de data`);
        } else if (Number.isNaN(Date.parse(b.dataPagamento))) {
          errors.push(`boletos[${index}].dataPagamento: formato de data inválido`);
        }
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: input as BoletoImportSchema };
};

export const detectDuplicateTransactions = (
  transactions: TransactionForDuplicate[],
  existingHashes: Set<string>
): Set<number> => {
  const duplicateIndices = new Set<number>();

  for (const [index, t] of transactions.entries()) {
    const hash = calculateTransactionHash(t.data, t.descricao, t.valor);
    if (existingHashes.has(hash)) {
      duplicateIndices.add(index);
    }
  }

  return duplicateIndices;
};

export const detectDuplicateTransactionsAsync = async (
  transactions: TransactionForDuplicate[],
  usuarioId: UsuarioId
): Promise<Set<string>> => {
  const hashes = transactions.map((t) => calculateTransactionHash(t.data, t.descricao, t.valor));

  const existingTransactions = await TransacaoModel.find({
    usuarioId,
    data: {
      $in: transactions.map((t) => new Date(t.data)),
    },
  }).lean();

  const existingHashes = new Set<string>();

  for (const transaction of existingTransactions) {
    const hash = calculateTransactionHash(
      transaction.data.toISOString(),
      transaction.descricao,
      transaction.valor
    );
    existingHashes.add(hash);
  }

  const duplicateHashes = new Set<string>();
  for (const hash of hashes) {
    if (existingHashes.has(hash)) {
      duplicateHashes.add(hash);
    }
  }

  return duplicateHashes;
};
