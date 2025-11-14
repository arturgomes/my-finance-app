import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import type { EmprestimoId } from '../models/types/branded-ids';

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export type LoanValidationData = {
  valorTotal: number;
  taxaJuros: number;
  numeroParcelas: number;
};

export const canDeleteLoan = async (emprestimoId: EmprestimoId): Promise<boolean> => {
  const emprestimo = await EmprestimoModel.findById(emprestimoId);

  if (!emprestimo) {
    return false;
  }

  const parcelas = await ParcelaModel.countDocuments({ emprestimoId });

  if (parcelas > 0) {
    return false;
  }

  return true;
};

export const validateLoanData = (data: LoanValidationData): ValidationResult => {
  const errors: string[] = [];

  if (data.valorTotal <= 0) {
    errors.push('Valor total deve ser maior que zero');
  }

  if (data.taxaJuros < 0) {
    errors.push('Taxa de juros não pode ser negativa');
  }

  if (data.taxaJuros > 100) {
    errors.push('Taxa de juros não pode exceder 100%');
  }

  if (data.numeroParcelas < 1) {
    errors.push('Número de parcelas deve ser no mínimo 1');
  }

  if (data.numeroParcelas > 360) {
    errors.push('Número de parcelas não pode exceder 360');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
