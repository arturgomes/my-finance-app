import type { BankType, ExtractedText, ParsedData } from '../types.js';

export type ParserResult = {
  success: boolean;
  data?: ParsedData;
  confidence: number;
  errors: string[];
};

export abstract class BaseParser {
  protected bankType: BankType;

  constructor(bankType: BankType) {
    this.bankType = bankType;
  }

  getBankType(): BankType {
    return this.bankType;
  }

  abstract canParse(text: ExtractedText): boolean;

  abstract parse(text: ExtractedText): ParserResult;

  protected calculateConfidence(extractedFields: Record<string, unknown>): number {
    const totalFields = Object.keys(extractedFields).length;
    if (totalFields === 0) return 0;

    const validFields = Object.values(extractedFields).filter(
      (value) => value !== null && value !== undefined && value !== ''
    ).length;

    return validFields / totalFields;
  }

  protected parseAmount(amountStr: string): number {
    const cleaned = amountStr
      .replace(/[R$\s]/g, '')
      .replace(/\./g, '')
      .replace(/,/, '.');

    return Number.parseFloat(cleaned);
  }

  protected parseDate(dateStr: string, invoiceYear: number, invoiceMonth: number): string {
    const patterns = [/(\d{2})\/(\d{2})/, /(\d{2})\s+(\w{3})/, /(\d{2})\s+([A-Z]{3})/];

    for (const pattern of patterns) {
      const match = dateStr.match(pattern);
      if (match) {
        const day = match[1];
        const monthPart = match[2];
        const monthStr = this.parseMonthToNumber(monthPart);
        const transactionMonth = Number.parseInt(monthStr, 10);

        // Smart year inference: if transaction month is much later than invoice month,
        // it's from the previous year (installments from previous cycles)
        const year = this.inferTransactionYear(transactionMonth, invoiceMonth, invoiceYear);

        return `${year}-${monthStr.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
    }

    throw new Error(`Unable to parse date: ${dateStr}`);
  }

  /**
   * Infer the correct year for a transaction based on invoice period.
   *
   * Logic: If transaction month is > 2 months ahead of invoice month,
   * it must be from the previous year (e.g., Nov/Dec transactions in Sept invoice)
   */
  protected inferTransactionYear(
    transactionMonth: number,
    invoiceMonth: number,
    invoiceYear: number
  ): number {
    const monthDifference = transactionMonth - invoiceMonth;

    // If transaction is more than 2 months in the future, it's from last year
    // Example: Invoice Sep (9), Transaction Nov (11) → diff = 2, keep same year
    //          Invoice Sep (9), Transaction Dec (12) → diff = 3, subtract 1 year
    if (monthDifference > 2) {
      return invoiceYear - 1;
    }

    return invoiceYear;
  }

  protected parseMonthName(monthName: string): number {
    const monthNames: Record<string, number> = {
      janeiro: 1,
      jan: 1,
      fevereiro: 2,
      fev: 2,
      março: 3,
      mar: 3,
      abril: 4,
      abr: 4,
      maio: 5,
      mai: 5,
      junho: 6,
      jun: 6,
      julho: 7,
      jul: 7,
      agosto: 8,
      ago: 8,
      setembro: 9,
      set: 9,
      outubro: 10,
      out: 10,
      novembro: 11,
      nov: 11,
      dezembro: 12,
      dez: 12,
    };

    return monthNames[monthName.toLowerCase()] || 1;
  }

  private parseMonthToNumber(monthPart: string): string {
    const monthMap: Record<string, string> = {
      JAN: '01',
      FEV: '02',
      MAR: '03',
      ABR: '04',
      MAI: '05',
      JUN: '06',
      JUL: '07',
      AGO: '08',
      SET: '09',
      OUT: '10',
      NOV: '11',
      DEZ: '12',
    };

    return monthMap[monthPart.toUpperCase()] || monthPart;
  }

  protected extractInstallmentInfo(description: string): {
    isInstallment: boolean;
    installmentNumber?: number;
    totalInstallments?: number;
    cleanDescription: string;
  } {
    const prefixPattern = /(\d+)\/(\d+)\s+(.*)/;
    const suffixPattern = /(.+?)\s*-?\s*Parcela\s+(\d+)\/(\d+)/i;

    let match = description.match(suffixPattern);
    if (match) {
      return {
        isInstallment: true,
        installmentNumber: Number.parseInt(match[2], 10),
        totalInstallments: Number.parseInt(match[3], 10),
        cleanDescription: match[1].trim(),
      };
    }

    match = description.match(prefixPattern);
    if (match) {
      return {
        isInstallment: true,
        installmentNumber: Number.parseInt(match[1], 10),
        totalInstallments: Number.parseInt(match[2], 10),
        cleanDescription: match[3].trim(),
      };
    }

    return {
      isInstallment: false,
      cleanDescription: description,
    };
  }
}
