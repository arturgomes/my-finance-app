import type { ExtractedText, ParsedData, ParsedTransaction } from '../types.js';
import { BaseParser, type ParserResult } from './base.parser.js';

export class ItauParser extends BaseParser {
  constructor() {
    super('itau');
  }

  canParse(text: ExtractedText): boolean {
    // Itaú PDFs may not have brand name in body, use generic credit card indicators
    // Note: Itaú PDFs often have spacing issues (e.g., "cr é dito" instead of "crédito")
    const textUpper = text.fullText.toUpperCase();

    // Remove all spaces for matching to handle spacing issues
    const textNoSpaces = textUpper.replace(/\s+/g, '');

    // Check for uniquely Itaú terms
    const keywords = [
      'ITAU', // Brand name
      'JUROSEIMPOSTOS', // Unique Itaú section header
      'OPAGAMENTODOVALORTOTAL', // Another unique phrase pattern
    ];

    return keywords.some((keyword) => textNoSpaces.includes(keyword));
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
    // Itaú card pattern: 5162.XXXX.XXXX.9877
    const cardPatterns = [
      /(\d{4})[\s.X]+XXXX[\s.X]+XXXX[\s.X]+(\d{4})/i, // Format with dots/X
      /Cart\s*ã\s*o[:\s]*(\d{4})/i, // "Cartão" header
      /final\s+(\d{4})/i, // "final 9877"
    ];

    const limitPatterns = [
      /Limite\s+total\s+de\s+cr\s*é\s*dito[:\s]*R?\$?\s*([\d.,]+)/i,
      /Limite\s+de\s+cr\s*é\s*dito[:\s]*R?\$?\s*([\d.,]+)/i,
    ];

    let cardMatch: RegExpMatchArray | null = null;
    for (const pattern of cardPatterns) {
      cardMatch = text.match(pattern);
      if (cardMatch) {
        break;
      }
    }

    let limitMatch: RegExpMatchArray | null = null;
    for (const pattern of limitPatterns) {
      limitMatch = text.match(pattern);
      if (limitMatch) {
        break;
      }
    }

    if (!cardMatch) {
      throw new Error('Card number not found');
    }

    // Extract last 4 digits (could be in group 1 or 2)
    const lastFour = cardMatch[2] || cardMatch[1];

    return {
      lastFourDigits: lastFour,
      limit: limitMatch ? this.parseAmount(limitMatch[1]) : undefined,
    };
  }

  private extractInvoiceInfo(text: string): {
    month: number;
    year: number;
    total: number;
    dueDate?: string;
  } {
    // Itaú uses due date (vencimento) to derive period
    // Note: Font issues may cause V to be extracted as I (Iencimento)
    const dueDatePattern = /[VI]encimento[:\s]*(\d{2})\/(\d{2})\/(\d{4})/i;

    // Try to find total amount
    const totalPatterns = [
      /O\s+total\s+da\s+sua\s+fatura\s+é[:\s]*R?\$?\s*([\d.,]+)/i,
      /Total\s+desta\s+fatura[:\s]*R?\$?\s*([\d.,]+)/i,
      /Valor\s+do\s+Documento[:\s]*R?\$?\s*([\d.,]+)/i,
    ];

    const dueDateMatch = text.match(dueDatePattern);
    if (!dueDateMatch) {
      throw new Error('Due date not found');
    }

    let totalMatch: RegExpMatchArray | null = null;
    for (const pattern of totalPatterns) {
      totalMatch = text.match(pattern);
      if (totalMatch) {
        break;
      }
    }

    if (!totalMatch) {
      throw new Error('Invoice total not found');
    }

    // Extract month and year from due date
    const day = Number.parseInt(dueDateMatch[1], 10);
    const month = Number.parseInt(dueDateMatch[2], 10);
    const year = Number.parseInt(dueDateMatch[3], 10);

    return {
      month,
      year,
      total: this.parseAmount(totalMatch[1]),
      dueDate: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
    };
  }

  private extractTransactions(
    text: string,
    invoiceYear: number,
    invoiceMonth: number
  ): ParsedTransaction[] {
    const installmentMatches = this.extractInstallmentTransactions(text);
    const singleMatches = this.extractSingleTransactions(text);

    const allMatches = [...installmentMatches, ...singleMatches];

    // Extract categories for each transaction
    const matchesWithCategories = allMatches.map((match) => ({
      ...match,
      category: this.extractCategoryForTransaction(text, match),
    }));

    return matchesWithCategories
      .map((match) => this.buildTransaction(match, invoiceYear, invoiceMonth))
      .filter((tx): tx is ParsedTransaction => tx !== null);
  }

  private extractInstallmentTransactions(text: string): Array<{
    day: string;
    month: string;
    description: string;
    amount: string;
    installmentCurrent: string;
    installmentTotal: string;
  }> {
    const matches: Array<{
      day: string;
      month: string;
      description: string;
      amount: string;
      installmentCurrent: string;
      installmentTotal: string;
    }> = [];

    // Pattern 1: DD/MM DESCRIPTION (X/Y) AMOUNT - parentheses format
    // Description should not contain dates, amounts, or newlines
    const patternWithParens =
      /(\d{2})\/(\d{2})\s+([A-ZÀ-Úa-z0-9*.\-\s]+?)\s*\((\d+)\/(\d+)\)\s*([\d.,]+)(?=\s*(?:\d{2}\/\d{2}|[\n\r]|$))/g;

    // Pattern 2: DD/MM DESCRIPTION XX/YY AMOUNT - suffix format without parentheses
    // Examples: "22/07 JoelmaMicael-CT 02/02 110,00" or "25/07 DROGARIA REI-CT GO02/02 63,93"
    // Description is limited to alphanumeric, spaces, dots, hyphens, asterisks (no newlines)
    const patternSuffix =
      /(\d{2})\/(\d{2})\s+([A-ZÀ-Úa-z0-9*.\-\s]+?)(\d{2})\/(\d{2})\s+([\d.,]+)(?=\s*(?:\d{2}\/\d{2}|[\n\r]|$))/g;

    const maxMatches = 500;
    let match: RegExpExecArray | null;

    // Extract pattern 1 (with parentheses)
    while ((match = patternWithParens.exec(text)) !== null && matches.length < maxMatches) {
      matches.push({
        day: match[1],
        month: match[2],
        description: match[3].trim(),
        installmentCurrent: match[4],
        installmentTotal: match[5],
        amount: match[6],
      });
    }

    // Extract pattern 2 (suffix without parentheses)
    while ((match = patternSuffix.exec(text)) !== null && matches.length < maxMatches) {
      const description = match[3].trim();
      const installmentCurrent = match[4];
      const installmentTotal = match[5];

      // Verify it's a valid installment pattern (current <= total, both > 0)
      const current = Number.parseInt(installmentCurrent, 10);
      const total = Number.parseInt(installmentTotal, 10);

      if (current > 0 && total > 0 && current <= total && total <= 99) {
        matches.push({
          day: match[1],
          month: match[2],
          description,
          installmentCurrent,
          installmentTotal,
          amount: match[6],
        });
      }
    }

    return matches;
  }

  private extractSingleTransactions(text: string): Array<{
    day: string;
    month: string;
    description: string;
    amount: string;
  }> {
    // Pattern: DD/MM DESCRIPTION AMOUNT (no installment parentheses)
    // Exclude patterns that have (X/Y) to avoid duplicating installment transactions
    // Stop at newline to avoid capturing multiple transactions
    const pattern = /(\d{2})\/(\d{2})\s+([^\n\r(]+?)\s+([\d.,]+)(?=\s*(?:\n|\r|$))/g;
    const matches: Array<{
      day: string;
      month: string;
      description: string;
      amount: string;
    }> = [];

    const maxMatches = 500;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null && matches.length < maxMatches) {
      const description = match[3].trim();

      // Skip if this looks like it should be an installment (has parentheses nearby)
      if (description.includes('(') || description.includes(')')) {
        continue;
      }

      // Skip if description ends with XX/YY pattern (installment suffix without parentheses)
      if (/\d{2}\/\d{2}$/.test(description)) {
        continue;
      }

      matches.push({
        day: match[1],
        month: match[2],
        description,
        amount: match[4],
      });
    }

    return matches;
  }

  private isValidCategory(category: string): boolean {
    const MIN_LENGTH = 2;
    const MAX_LENGTH = 50;

    if (category.length <= MIN_LENGTH || category.length >= MAX_LENGTH) {
      return false;
    }

    const invalidPatterns = [
      /^\d+\/\d+$/, // Date patterns
      /^continua$/i, // Pagination text
      /^total$/i, // Summary text
      /^data$/i, // Header text
      /^movimenta/i, // Header text
      /^lan[çc]amentos$/i, // Header text
    ];

    return !invalidPatterns.some((pattern) => pattern.test(category));
  }

  private extractCategoryForTransaction(
    text: string,
    match: {
      day: string;
      month: string;
      description: string;
      amount: string;
    }
  ): string | undefined {
    // Pattern: Look for category on the line after the transaction
    // Example: "17/07 STOCKCAREQUIPADORA02/02 208,09\nVEÍCULOS .PARNAMIRIM"
    // Category is typically all caps word after newline, before location (starting with .)

    const escapedDescription = match.description.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const transactionPattern = new RegExp(
      `${match.day}/${match.month}\\s+${escapedDescription}.*?[\\n\\r]+([A-ZÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜ]+(?:\\s+[A-ZÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜ]+)*)(?:\\s*\\.|\\s*[\\n\\r]|\\s+\\d{2}/\\d{2}|$)`,
      'i'
    );

    const categoryMatch = text.match(transactionPattern);
    if (!categoryMatch?.[1]) {
      return undefined;
    }

    const category = categoryMatch[1].trim();
    return this.isValidCategory(category) ? category : undefined;
  }

  private buildTransaction(
    match: {
      day: string;
      month: string;
      description: string;
      amount: string;
      category?: string;
      installmentCurrent?: string;
      installmentTotal?: string;
    },
    invoiceYear: number,
    invoiceMonth: number
  ): ParsedTransaction | null {
    if (!this.isValidTransaction(match.day, match.month, match.description)) {
      return null;
    }

    try {
      const amount = this.parseAmount(match.amount);
      const minAmount = 0.01;

      if (amount < minAmount) {
        return null;
      }

      const transactionMonth = Number.parseInt(match.month, 10);
      const year = this.inferTransactionYear(transactionMonth, invoiceMonth, invoiceYear);
      const date = `${year}-${match.month.padStart(2, '0')}-${match.day.padStart(2, '0')}`;

      if (match.installmentCurrent && match.installmentTotal) {
        return {
          date,
          description: match.description,
          amount,
          category: match.category,
          isInstallment: true,
          installmentNumber: Number.parseInt(match.installmentCurrent, 10),
          totalInstallments: Number.parseInt(match.installmentTotal, 10),
        };
      }

      return {
        date,
        description: match.description,
        amount,
        category: match.category,
        isInstallment: false,
      };
    } catch {
      return null;
    }
  }

  private isValidTransaction(day: string, month: string, description: string): boolean {
    // Validate date
    const dayNum = Number.parseInt(day, 10);
    const monthNum = Number.parseInt(month, 10);
    if (dayNum > 31 || dayNum < 1 || monthNum > 12 || monthNum < 1) {
      return false;
    }

    // Skip header/summary lines
    if (/^(DATA|Lan\s*ç\s*amentos|ESTABELECIMENTO|VALOR|Limites)/i.test(description)) {
      return false;
    }

    // Skip if description is too short or looks like a category
    if (description.length < 5) {
      return false;
    }
    if (/^(DIVERSOS|EDUCA|VE.*CULOS|SA.*DE|ALIMENTA)/i.test(description)) {
      return false;
    }

    return true;
  }
}
