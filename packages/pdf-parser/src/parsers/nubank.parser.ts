import type { ExtractedText, ParsedData, ParsedTransaction } from '../types.js';
import { BaseParser, type ParserResult } from './base.parser.js';

export class NubankParser extends BaseParser {
  constructor() {
    super('nubank');
  }

  canParse(text: ExtractedText): boolean {
    const keywords = ['NUBANK', 'NU PAGAMENTOS'];
    return keywords.some((keyword) => text.fullText.toUpperCase().includes(keyword));
  }

  parse(text: ExtractedText): ParserResult {
    const errors: string[] = [];
    // Use normalized text if available, otherwise fall back to raw text
    const textToUse = text.normalizedText || text.fullText;

    try {
      const cardInfo = this.extractCardInfo(textToUse);
      const invoiceInfo = this.extractInvoiceInfo(textToUse);
      const transactions = this.extractTransactions(textToUse, invoiceInfo.year, invoiceInfo.month);

      // Add warning if card number wasn't found
      if (cardInfo.lastFourDigits === '0000') {
        errors.push('Card number not found in PDF - please select your card manually');
      }

      const data: ParsedData = {
        bank: this.bankType,
        card: {
          lastFourDigits: cardInfo.lastFourDigits,
          limit: cardInfo.limit,
        },
        invoice: {
          month: invoiceInfo.month,
          year: invoiceInfo.year,
          total: invoiceInfo.total,
          dueDate: invoiceInfo.dueDate,
        },
        transactions,
      };

      const confidence = this.calculateConfidence({
        cardLastDigits: cardInfo.lastFourDigits !== '0000' ? cardInfo.lastFourDigits : null,
        month: invoiceInfo.month,
        year: invoiceInfo.year,
        total: invoiceInfo.total,
        transactions: transactions.length > 0,
      });

      return {
        success: true,
        data,
        confidence,
        errors,
      };
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Unknown parsing error');
      return {
        success: false,
        confidence: 0,
        errors,
      };
    }
  }

  private extractCardInfo(text: string): {
    lastFourDigits: string;
    limit?: number;
  } {
    // Try multiple patterns for card number
    const cardPatterns = [
      /[•●]{4}\s*(\d{4})/, // •••• 5494
      /Cartão[:\s]*\*+\s*(\d{4})/i, // Cartão: **** 5494
      /\*{4}\s+\*{4}\s+\*{4}\s+(\d{4})/, // **** **** **** 5494
      /final\s+(\d{4})/i, // final 5494
      /(\d{4})\s*$/, // Last 4 digits at end of line
    ];

    const limitPatterns = [
      /Limite\s+total\s+do\s+cartão\s+de\s+crédito[:\s]*R\$\s*([\d.,]+)/i,
      /Limite\s+disponível[:\s]*R\$\s*([\d.,]+)/i,
    ];

    let cardMatch: RegExpMatchArray | null = null;
    for (const pattern of cardPatterns) {
      cardMatch = text.match(pattern);
      if (cardMatch) break;
    }

    let limitMatch: RegExpMatchArray | null = null;
    for (const pattern of limitPatterns) {
      limitMatch = text.match(pattern);
      if (limitMatch) break;
    }

    if (!cardMatch) {
      // Return default values when card number is not found
      // User can select the card manually in the UI
      return {
        lastFourDigits: '0000',
        limit: limitMatch ? this.parseAmount(limitMatch[1]) : undefined,
      };
    }

    return {
      lastFourDigits: cardMatch[1],
      limit: limitMatch ? this.parseAmount(limitMatch[1]) : undefined,
    };
  }

  private extractInvoiceInfo(text: string): {
    month: number;
    year: number;
    total: number;
    dueDate?: string;
  } {
    const monthNames: Record<string, number> = {
      JAN: 1,
      JANEIRO: 1,
      FEV: 2,
      FEVEREIRO: 2,
      MAR: 3,
      MARÇO: 3,
      MARCO: 3,
      ABR: 4,
      ABRIL: 4,
      MAI: 5,
      MAIO: 5,
      JUN: 6,
      JUNHO: 6,
      JUL: 7,
      JULHO: 7,
      AGO: 8,
      AGOSTO: 8,
      SET: 9,
      SETEMBRO: 9,
      OUT: 10,
      OUTUBRO: 10,
      NOV: 11,
      NOVEMBRO: 11,
      DEZ: 12,
      DEZEMBRO: 12,
    };

    const invoicePatterns = [
      /FATURA\s+(\d{2})\s+([A-Z]{3})\s+(\d{4})/i, // FATURA 06 OUT 2025
      /FATURA\s+DE\s+([A-ZÇÁÉÍÓÚ]+)\s+(\d{4})/i, // FATURA DE OUTUBRO 2025
      /fatura\s+de\s+([a-zçáéíóú]+)/i, // fatura de outubro (need to get year from due date)
    ];

    const totalPatterns = [
      /Total\s+a\s+pagar\s+R\$\s*([\d.,]+)/i,
      /Total[:\s]*R\$\s*([\d.,]+)/i,
      /no\s+valor\s+de\s+R\$\s*([\d.,]+)/i,
    ];

    const dueDatePatterns = [
      /Data\s+de\s+vencimento[:\s]*(\d{2})\s+([A-Z]{3})\s+(\d{4})/i,
      /Vencimento[:\s]*(\d{2})\/(\d{2})\/(\d{4})/i,
    ];

    let invoiceMatch: RegExpMatchArray | null = null;
    let monthValue: number | undefined;
    let yearValue: number | undefined;

    // First try to extract due date to get year if needed
    let dueDateMatch: RegExpMatchArray | null = null;
    for (const pattern of dueDatePatterns) {
      dueDateMatch = text.match(pattern);
      if (dueDateMatch) break;
    }

    for (const pattern of invoicePatterns) {
      invoiceMatch = text.match(pattern);
      if (invoiceMatch) {
        if (pattern.source.includes('FATURA\\s+\\d{2}')) {
          // FATURA 06 OUT 2025
          monthValue = monthNames[invoiceMatch[2].toUpperCase()];
          yearValue = Number.parseInt(invoiceMatch[3], 10);
        } else if (pattern.source.includes('FATURA\\s+DE\\s+')) {
          // FATURA DE OUTUBRO 2025
          monthValue = monthNames[invoiceMatch[1].toUpperCase()];
          yearValue = invoiceMatch[2] ? Number.parseInt(invoiceMatch[2], 10) : undefined;
        } else {
          // fatura de outubro (lowercase, no year)
          monthValue = monthNames[invoiceMatch[1].toUpperCase()];
          // Get year from due date if available
          if (dueDateMatch) {
            yearValue = Number.parseInt(dueDateMatch[3] || dueDateMatch[4], 10);
          }
        }
        if (monthValue && yearValue) break;
      }
    }

    let totalMatch: RegExpMatchArray | null = null;
    for (const pattern of totalPatterns) {
      totalMatch = text.match(pattern);
      if (totalMatch) break;
    }

    if (!monthValue || !yearValue || !totalMatch) {
      throw new Error('Invoice information not found');
    }

    return {
      month: monthValue,
      year: yearValue,
      total: this.parseAmount(totalMatch[1]),
      dueDate: dueDateMatch
        ? `${dueDateMatch[3] || yearValue}-${String(monthValue).padStart(2, '0')}-${dueDateMatch[1]}`
        : undefined,
    };
  }

  private extractTransactions(
    text: string,
    invoiceYear: number,
    invoiceMonth: number
  ): ParsedTransaction[] {
    const transactions: ParsedTransaction[] = [];

    // Pattern for Nubank format: DD MMM   •••• DDDD   Description   R$ amount
    const transactionPatterns = [
      /(\d{2})\s+([A-Z]{3})\s+[•●]{4}\s+\d{4}\s+(.+?)\s+R\$\s*([\d.,]+)/gi,
      /(\d{2}\/\d{2})\s+(.+?)\s+R\$\s*([\d.,]+)/g,
    ];

    for (const pattern of transactionPatterns) {
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(text)) !== null) {
        try {
          let dateStr: string;
          let description: string;
          let amountStr: string;

          if (match.length === 5) {
            // Format: DD MMM •••• DDDD Description R$ amount
            const day = match[1];
            const month = match[2];
            dateStr = `${day} ${month}`;
            description = match[3].trim();
            amountStr = match[4];
          } else {
            // Format: DD/MM Description R$ amount
            dateStr = match[1];
            description = match[2].trim();
            amountStr = match[3];
          }

          // Skip if description contains footer/header markers
          if (description.match(/^\d+\s+de\s+\d+$/)) continue;
          if (description.length < 3) continue;

          const installmentInfo = this.extractInstallmentInfo(description);
          const date = this.parseDate(dateStr, invoiceYear, invoiceMonth);
          const amount = this.parseAmount(amountStr);

          if (amount > 0) {
            transactions.push({
              date,
              description: installmentInfo.cleanDescription,
              amount,
              isInstallment: installmentInfo.isInstallment,
              installmentNumber: installmentInfo.installmentNumber,
              totalInstallments: installmentInfo.totalInstallments,
            });
          }
        } catch (_error) {}
      }

      if (transactions.length > 0) break;
    }

    return transactions;
  }
}
