import type { ParsedData } from '../types.js';

export type CreditCardImportJSON = {
  cartao: {
    bandeira: string;
    ultimosDigitos: string;
    diaVencimento?: number;
    diaFechamento?: number;
    limite?: number;
  };
  transacoes: Array<{
    data: string;
    descricao: string;
    valor: number;
    parcelada: boolean;
    numeroParcelas?: number;
    parcelaAtual?: number;
    categoria?: string;
  }>;
};

export function convertToImportJSON(parsedData: ParsedData): CreditCardImportJSON {
  const bandeira = inferBandeira(parsedData.bank);

  return {
    cartao: {
      bandeira,
      ultimosDigitos: parsedData.card.lastFourDigits,
      limite: parsedData.card.limit,
      diaVencimento: parsedData.invoice.dueDate
        ? extractDay(parsedData.invoice.dueDate)
        : undefined,
      diaFechamento: undefined,
    },
    transacoes: parsedData.transactions.map((t) => ({
      data: t.date,
      descricao: t.description,
      valor: t.amount,
      categoria: t.category,
      parcelada: t.isInstallment ?? false,
      numeroParcelas: t.totalInstallments,
      parcelaAtual: t.installmentNumber,
    })),
  };
}

function inferBandeira(bank: string): string {
  const bandeiraMap: Record<string, string> = {
    nubank: 'visa',
    itau: 'mastercard',
    mercadopago: 'mastercard',
  };

  return bandeiraMap[bank] || 'visa';
}

function extractDay(dateStr: string): number | undefined {
  const match = dateStr.match(/-(\d{2})$/);
  return match ? Number.parseInt(match[1], 10) : undefined;
}
