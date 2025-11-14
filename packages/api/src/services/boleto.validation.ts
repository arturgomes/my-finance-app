import { BoletoModel } from '../models/boleto.model';
import type { BoletoId } from '../models/types/branded-ids';

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export type BoletoValidationData = {
  valor: number;
  dataVencimento: Date;
  recorrente: boolean;
  diaVencimentoRecorrente?: number;
};

export const canDeleteBoleto = async (boletoId: BoletoId): Promise<boolean> => {
  const boleto = await BoletoModel.findById(boletoId);

  if (!boleto) {
    return false;
  }

  if (boleto.transacaoId) {
    return false;
  }

  return true;
};

export const validateBoletoData = (data: BoletoValidationData): ValidationResult => {
  const errors: string[] = [];

  if (data.valor <= 0) {
    errors.push('Valor deve ser maior que zero');
  }

  if (data.valor > 1000000) {
    errors.push('Valor não pode exceder R$ 1.000.000,00');
  }

  if (!data.dataVencimento || Number.isNaN(data.dataVencimento.getTime())) {
    errors.push('Data de vencimento inválida');
  }

  if (data.recorrente && data.diaVencimentoRecorrente === undefined) {
    errors.push('Boleto recorrente deve ter dia de vencimento definido');
  }

  if (data.diaVencimentoRecorrente !== undefined) {
    if (data.diaVencimentoRecorrente < 1 || data.diaVencimentoRecorrente > 31) {
      errors.push('Dia de vencimento deve estar entre 1 e 31');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const validateCodigoBarras = (codigo: string): boolean => {
  if (!codigo) {
    return true;
  }

  const cleaned = codigo.replace(/\s/g, '');

  if (cleaned.length < 44 || cleaned.length > 48) {
    return false;
  }

  return /^\d+$/.test(cleaned);
};

export const validateDiaVencimento = (dia: number): boolean => {
  return dia >= 1 && dia <= 31;
};
