import type { ExtractedText, ParsedData, ParsedTransaction } from '../types.js';
import { BaseParser, type ParserResult } from './base.parser.js';

export class MercadoPagoParser extends BaseParser {
  constructor() {
    super('mercadopago');
  }

  canParse(text: ExtractedText): boolean {
    const keywords = ['MERCADO PAGO', 'MERCADOPAGO', 'RESUMO DO CARTÃO'];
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
        cardLastDigits: cardInfo.lastFourDigits,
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
      /(?:Cartão|Card)[:\s]*\[?\*+(\d{4})\]?/i, // [************1234] or ************1234
      /(?:Cartão|Card)[:\s]*\*+\s+(\d{4})/i, // **** 1234
      /\*{4,}\s*(\d{4})/, // **** 1234
      /final\s+(\d{4})/i,
    ];

    const limitPatterns = [
      /Limite\s+total[:\s]*R\$\s*([\d.,]+)/i,
      /Limite disponível[:\s]*R\$\s*([\d.,]+)/i,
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
      throw new Error('Card number not found');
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
    const totalPattern = /Total a pagar[:\s]*R\$\s*([\d.,]+)/i;
    const dueDatePattern = /Vence[m\s]+(?:em)?[:\s]*(\d{2})\/(\d{2})\/(\d{4})/i;

    const totalMatch = text.match(totalPattern);
    if (!totalMatch) {
      throw new Error('Invoice total not found');
    }

    const dueDateMatch = text.match(dueDatePattern);
    const { month, year } = this.extractMonthYear(text, dueDateMatch);

    return {
      month,
      year,
      total: this.parseAmount(totalMatch[1]),
      dueDate: dueDateMatch
        ? `${dueDateMatch[3]}-${dueDateMatch[2]}-${dueDateMatch[1]}`
        : undefined,
    };
  }

  private extractMonthYear(
    text: string,
    dueDateMatch: RegExpMatchArray | null
  ): {
    month: number;
    year: number;
  } {
    const headerPattern = /(?:sua|essa é sua)\s+fatura\s+de\s+(\w+)/i;
    const headerMatch = text.match(headerPattern);

    if (headerMatch) {
      return this.parseMonthNameAndYear(headerMatch[1], dueDateMatch);
    }

    return this.parseNumericMonthYear(text);
  }

  private parseMonthNameAndYear(
    monthName: string,
    dueDateMatch: RegExpMatchArray | null
  ): {
    month: number;
    year: number;
  } {
    if (!dueDateMatch) {
      throw new Error('Could not extract year from due date');
    }

    return {
      month: this.parseMonthName(monthName),
      year: Number.parseInt(dueDateMatch[3], 10),
    };
  }

  private parseNumericMonthYear(text: string): {
    month: number;
    year: number;
  } {
    const patterns = [/Período[:\s]*(\d{2})\/(\d{4})/i, /(\d{2})\/(\d{4})/];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return {
          month: Number.parseInt(match[1], 10),
          year: Number.parseInt(match[2], 10),
        };
      }
    }

    throw new Error('Invoice date not found');
  }

  private extractTransactions(
    text: string,
    invoiceYear: number,
    invoiceMonth: number
  ): ParsedTransaction[] {
    const transactions: ParsedTransaction[] = [];

    // Pattern: DD/MM   DESCRIPTION   (optional: Parcela X de Y)   R$ AMOUNT
    // Use simpler pattern that works with normalized text
    const transactionPattern =
      /(\d{2}\/\d{2})\s+(.+?)\s+(?:Parcela\s+\d+\s+de\s+\d+\s+)?R\$\s*([\d.,]+)/gi;

    let match: RegExpExecArray | null;
    let iterations = 0;
    const maxIterations = 500; // Safety limit

    while ((match = transactionPattern.exec(text)) !== null && iterations < maxIterations) {
      iterations++;
      const dateStr = match[1];
      const description = match[2].trim();
      const amountStr = match[3];

      // Skip if description is too short
      if (description.length < 3) continue;

      // Skip header/summary lines
      if (/^(Data|Movimentaç|Valor|Total|Resumo|Pagamento|Tarifas|multas|8uros)/i.test(description))
        continue;

      // Skip lines that are clearly not transactions (contain multiple currency symbols)
      if ((description.match(/R\$/g) || []).length > 1) continue;

      try {
        const installmentInfo = this.extractInstallmentInfo(description);
        const date = this.parseDate(dateStr, invoiceYear, invoiceMonth);
        const amount = this.parseAmount(amountStr);

        // Skip amounts that are too small (likely parsing errors)
        if (amount < 0.01) continue;

        // Skip if description is just numbers or special chars
        if (/^[\d\s.,$*-]+$/.test(installmentInfo.cleanDescription)) continue;

        transactions.push({
          date,
          description: installmentInfo.cleanDescription,
          amount,
          isInstallment: installmentInfo.isInstallment,
          installmentNumber: installmentInfo.installmentNumber,
          totalInstallments: installmentInfo.totalInstallments,
        });
      } catch (_error) {
        // Skip transactions that fail to parse
      }
    }

    return transactions;
  }
}
