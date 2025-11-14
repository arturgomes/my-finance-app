# PDF Parser - Centralized Architecture

## Overview

This document describes the centralized architecture for parsing credit card statements from multiple issuers. The design prioritizes extensibility, maintainability, and consistent extraction patterns across different bank formats.

## Design Principles

1. **Strategy Pattern**: Each bank has its own parser implementing a common interface
2. **Template Method Pattern**: Base parser provides common utilities (amount parsing, date parsing, installment extraction)
3. **Factory Pattern**: ParserFactory selects the appropriate parser based on bank detection
4. **Single Responsibility**: Each parser focuses only on its bank's format
5. **Open/Closed**: Easy to add new banks without modifying existing code

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                        API Layer                            │
│  POST /pdf-parser/parse - Handles file upload & routing    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Parser Orchestrator                       │
│  - Validates PDF file                                       │
│  - Extracts text using TextExtractor                        │
│  - Detects bank using BankDetector                          │
│  - Routes to appropriate parser via ParserFactory           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Parser Factory                           │
│  Creates parser instances based on detected bank type       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Base Parser                              │
│  - Common parsing utilities (amount, date, installment)     │
│  - Abstract methods for bank-specific extraction            │
│  - Confidence scoring algorithm                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────┬──────────────────┬─────────────────────┐
│  Nubank Parser   │  Itaú Parser     │  Mercado Pago Parser│
│  - Card pattern  │  - Card pattern  │  - Multi-card detect│
│  - Invoice regex │  - Invoice regex │  - Invoice regex    │
│  - Transaction   │  - Transaction   │  - Transaction      │
│    extraction    │    extraction    │    extraction       │
└──────────────────┴──────────────────┴─────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   JSON Converter                            │
│  Transforms ParsedData → CreditCardImportJSON               │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. BankDetector (NEW)

**Purpose**: Automatically detect which bank issued the PDF

**Location**: `packages/pdf-parser/src/detectors/bank.detector.ts`

**Strategy**: Multi-signal detection
- PDF metadata (Creator, Producer, Author)
- Text patterns (bank names, logos, specific formatting)
- Document structure (headers, footers, page layout)

**Example Signatures**:
```typescript
const BANK_SIGNATURES = {
  nubank: [
    /Nu\s*Pagamentos/i,
    /nubank/i,
    /•••• \d{4}/,  // Nubank uses bullets
  ],
  itau: [
    /Itaú.*Cartões/i,
    /MASTERCARD.*\d{12}/,
    /final \d{4}/i,
    /Valor em R\$/,
  ],
  mercadopago: [
    /Mercado\s*Pago/i,
    /Cartão Visa \[\*+\d{4}\]/,
    /Movimentações na fatura/,
  ],
};
```

### 2. BaseParser (ENHANCED)

**Current utilities**: Amount parsing, date parsing, installment extraction, confidence scoring

**New additions**:
```typescript
abstract class BaseParser {
  protected abstract readonly bankType: BankType;

  // New: Common patterns that all banks share
  protected readonly commonPatterns = {
    brazilianAmount: /R\$\s*([\d.,]+)/,
    dateVariations: [
      /(\d{2})\/(\d{2})\/(\d{4})/,  // DD/MM/YYYY
      /(\d{2})\/(\d{2})/,            // DD/MM
      /(\d{2})\s+(\w{3})/,           // DD MMM
    ],
    installmentVariations: [
      /Parcela\s+(\d+)\s+de\s+(\d+)/i,     // Itaú, MP
      /Parcela\s+(\d+)\/(\d+)/i,           // Nubank
      /(\d+)\/(\d+)\s+.+/,                 // Generic
    ],
  };

  // New: Extract card number (last 4 digits) - varies by bank
  protected abstract extractCardNumber(text: string): string | null;

  // New: Extract invoice period - varies by bank
  protected abstract extractInvoicePeriod(text: string): { month: number; year: number } | null;

  // New: Extract total amount - varies by bank
  protected abstract extractTotalAmount(text: string): number | null;

  // New: Extract transactions - bank-specific logic
  protected abstract extractTransactions(text: string): RawTransaction[];

  // Common: Calculate overall confidence
  protected calculateConfidence(parsed: ParsedData): number {
    const weights = {
      hasCardNumber: 0.2,
      hasInvoicePeriod: 0.2,
      hasTotalAmount: 0.15,
      hasTransactions: 0.25,
      transactionQuality: 0.2,
    };

    let score = 0;
    if (parsed.cardNumber) score += weights.hasCardNumber;
    if (parsed.invoiceMonth && parsed.invoiceYear) score += weights.hasInvoicePeriod;
    if (parsed.totalAmount > 0) score += weights.hasTotalAmount;
    if (parsed.transactions.length > 0) score += weights.hasTransactions;

    // Quality: % of transactions with all fields
    const completeTransactions = parsed.transactions.filter(
      t => t.date && t.description && t.amount
    ).length;
    score += weights.transactionQuality * (completeTransactions / parsed.transactions.length || 0);

    return score;
  }
}
```

### 3. Bank-Specific Parsers

Each parser implements the abstract methods with bank-specific regex patterns.

#### Nubank Parser Patterns (VALIDATED ✅)

```typescript
class NubankParser extends BaseParser {
  protected readonly bankType = 'nubank';

  protected extractCardNumber(text: string): string | null {
    // Pattern: "•••• 5494"
    const match = text.match(/•{4}\s+(\d{4})/);
    return match ? match[1] : null;
  }

  protected extractInvoicePeriod(text: string) {
    // Patterns:
    // - "FATURA 06 OUT 2025"
    // - "fatura de outubro"
    const patterns = [
      /FATURA\s+\d+\s+(\w+)\s+(\d{4})/i,
      /fatura\s+de\s+(\w+)/i,
    ];
    // ... month name to number conversion
  }

  protected extractTransactions(text: string) {
    // Pattern: "30 AGO •••• 5494 Casas Bahia - Parcela 3/3 R$ 86,32"
    const regex = /(\d{2})\s+(\w{3})\s+•{4}\s+(\d{4})\s+(.+?)\s+R\$\s+([\d.,]+)/g;
    // ...
  }
}
```

#### Itaú Parser Patterns (TO BE UPDATED)

From the extracted text, Itaú has these characteristics:

```typescript
class ItauParser extends BaseParser {
  protected readonly bankType = 'itau';

  protected extractCardNumber(text: string): string | null {
    // Patterns found:
    // - "final 9877"
    // - "final 8907"
    const match = text.match(/final\s+(\d{4})/i);
    return match ? match[1] : null;
  }

  protected extractInvoicePeriod(text: string) {
    // Pattern: "PC - 00 02413 VK045 02/10/2025" (closing date)
    // Pattern: "(08/10 a 07/11)" (billing period)
    const match = text.match(/\((\d{2})\/(\d{2})\s+a\s+(\d{2})\/(\d{2})\)/);
    if (match) {
      return {
        month: parseInt(match[3], 10),
        year: 2025, // Extract from document or infer
      };
    }
    return null;
  }

  protected extractTotalAmount(text: string): number | null {
    // Pattern: "Total dos lançamentos atuais 3.327,22"
    const match = text.match(/Total\s+dos\s+lançamentos\s+atuais\s+([\d.,]+)/i);
    return match ? this.parseAmount(`R$ ${match[1]}`) : null;
  }

  protected extractTransactions(text: string): RawTransaction[] {
    // Pattern: "01/04   MORADA   DA   PA*CRT7006/12   75,47"
    // Format: DATE   DESCRIPTION   VALUE
    // Installment may be embedded: "MORADA DA PA*CRT7006/12" means 6/12
    const regex = /(\d{2}\/\d{2})\s+(.+?)\s+([\d.,]+)\s+(?=\d{2}\/\d{2}|DATA|$)/g;

    const transactions: RawTransaction[] = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
      const [_, date, description, amount] = match;

      // Extract installment from description if present
      const installmentMatch = description.match(/(\d{2})\/(\d{2})/);

      transactions.push({
        date,
        description: description.trim(),
        amount: this.parseAmount(`R$ ${amount}`),
        isInstallment: !!installmentMatch,
        installmentNumber: installmentMatch ? parseInt(installmentMatch[1], 10) : undefined,
        totalInstallments: installmentMatch ? parseInt(installmentMatch[2], 10) : undefined,
      });
    }

    return transactions;
  }
}
```

#### Mercado Pago Parser Patterns (TO BE UPDATED)

From the extracted text, Mercado Pago has these unique characteristics:

**Key Observations**:
1. **Multi-card statements**: "Cartão Visa [************0848]" and "Cartão Visa [************2706]"
2. **Special characters**: Uses `õ` instead of `D`, `ê` instead of `M` (encoding issues)
3. **Installment format**: "Parcela 11 de 18" (similar to Itaú)
4. **Date format**: "03/11", "30/12" (DD/MM)

```typescript
class MercadoPagoParser extends BaseParser {
  protected readonly bankType = 'mercadopago';

  protected extractCardNumbers(text: string): string[] {
    // Pattern: "Cartão Visa [************0848]"
    const regex = /Cartão Visa \[\*+(\d{4})\]/g;
    const cards: string[] = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
      cards.push(match[1]);
    }

    return [...new Set(cards)]; // Remove duplicates
  }

  protected extractInvoicePeriod(text: string) {
    // Pattern: "Vence em  17/09/2025"
    // Pattern: "Essa é sua fatura de setembro"
    const monthMatch = text.match(/fatura\s+de\s+(\w+)/i);
    const dateMatch = text.match(/Vence\s+em\s+(\d{2})\/(\d{2})\/(\d{4})/i);

    if (dateMatch) {
      return {
        month: parseInt(dateMatch[2], 10),
        year: parseInt(dateMatch[3], 10),
      };
    }
    return null;
  }

  protected extractTotalAmount(text: string): number | null {
    // Pattern: "Total a pagar  R$ 13.482,65"
    // Note: May use "R$" or "$M" due to encoding issues
    const match = text.match(/Total\s+a\s+pagar\s+(?:R\$|\$M)\s+([\d.,]+)/i);
    return match ? this.parseAmount(`R$ ${match[1]}`) : null;
  }

  protected extractTransactions(text: string): RawTransaction[] {
    // Pattern: "03/11   MERCADOLIVRE•LOJAELETROL   Parcela 11 de 18   $M 142,83"
    // Pattern: "14/08   POSTO RCM   $M 320,09"

    // Normalize encoding issues
    const normalizedText = text
      .replace(/õ/g, 'D')
      .replace(/ê/g, 'M')
      .replace(/\$M/g, 'R$');

    const regex = /(\d{2}\/\d{2})\s+(.+?)\s+(?:Parcela\s+(\d+)\s+de\s+(\d+)\s+)?R\$\s+([\d.,]+)/gi;

    const transactions: RawTransaction[] = [];
    let match;

    while ((match = regex.exec(normalizedText)) !== null) {
      const [_, date, description, currentInstallment, totalInstallments, amount] = match;

      transactions.push({
        date,
        description: description.trim(),
        amount: this.parseAmount(`R$ ${amount}`),
        isInstallment: !!currentInstallment,
        installmentNumber: currentInstallment ? parseInt(currentInstallment, 10) : undefined,
        totalInstallments: totalInstallments ? parseInt(totalInstallments, 10) : undefined,
      });
    }

    return transactions;
  }

  // New: Group transactions by card
  protected groupTransactionsByCard(text: string): Map<string, RawTransaction[]> {
    const cardSections = new Map<string, RawTransaction[]>();
    const cards = this.extractCardNumbers(text);

    for (const card of cards) {
      // Extract section for this card
      const sectionRegex = new RegExp(
        `Cartão Visa \\[\\*+${card}\\]([\\s\\S]*?)(?=Cartão Visa \\[|$)`,
        'g'
      );

      const match = sectionRegex.exec(text);
      if (match) {
        const sectionText = match[1];
        const transactions = this.extractTransactions(sectionText);
        cardSections.set(card, transactions);
      }
    }

    return cardSections;
  }
}
```

### 4. ParserFactory (NEW)

**Purpose**: Create the appropriate parser instance based on detected bank

```typescript
// packages/pdf-parser/src/parsers/parser.factory.ts

import type { BankType } from '../types.js';
import { BaseParser } from './base.parser.js';
import { NubankParser } from './nubank.parser.js';
import { ItauParser } from './itau.parser.js';
import { MercadoPagoParser } from './mercadopago.parser.js';

export class ParserFactory {
  private static parsers = new Map<BankType, () => BaseParser>([
    ['nubank', () => new NubankParser()],
    ['itau', () => new ItauParser()],
    ['mercadopago', () => new MercadoPagoParser()],
  ]);

  static createParser(bankType: BankType): BaseParser {
    const parserFactory = this.parsers.get(bankType);

    if (!parserFactory) {
      throw new Error(`Unsupported bank type: ${bankType}`);
    }

    return parserFactory();
  }

  static getSupportedBanks(): BankType[] {
    return Array.from(this.parsers.keys());
  }

  static registerParser(bankType: BankType, factory: () => BaseParser): void {
    this.parsers.set(bankType, factory);
  }
}
```

### 5. Main Parser Orchestrator (UPDATED)

```typescript
// packages/pdf-parser/src/index.ts

import { extractTextFromPdf } from './extractors/text.extractor.js';
import { detectBank } from './detectors/bank.detector.js';
import { ParserFactory } from './parsers/parser.factory.js';
import type { ParseResult, BankType } from './types.js';

export async function parsePdfStatement(
  pdfBuffer: Buffer,
  bankHint?: BankType
): Promise<ParseResult> {
  try {
    // Step 1: Extract text
    const { fullText } = await extractTextFromPdf(pdfBuffer);

    // Step 2: Detect bank (use hint if provided)
    const detectedBank = bankHint || detectBank(fullText);

    if (!detectedBank) {
      return {
        success: false,
        error: {
          code: 'BANK_NOT_DETECTED',
          message: 'Could not detect bank format. Please specify bank type.',
          supportedBanks: ParserFactory.getSupportedBanks(),
        },
      };
    }

    // Step 3: Create appropriate parser
    const parser = ParserFactory.createParser(detectedBank);

    // Step 4: Parse the statement
    const parsedData = parser.parse(fullText);

    // Step 5: Return result
    return {
      success: true,
      data: {
        bankDetected: detectedBank,
        confidence: parsedData.confidence,
        parsed: parsedData,
        warnings: parsedData.warnings || [],
      },
      metadata: {
        processingTimeMs: Date.now() - startTime,
        pageCount: textData.pageCount,
        transactionCount: parsedData.transactions.length,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'PARSING_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}
```

## Data Flow

1. **Upload PDF** → API receives file
2. **Extract Text** → TextExtractor processes PDF
3. **Detect Bank** → BankDetector identifies issuer
4. **Route to Parser** → ParserFactory creates appropriate parser
5. **Parse Statement** → Bank-specific parser extracts data
6. **Convert to JSON** → JSONConverter transforms to import format
7. **Return Result** → API sends back parsed data + warnings

## Adding a New Bank

To add support for a new bank (e.g., Bradesco):

1. **Create parser class**:
```typescript
// packages/pdf-parser/src/parsers/bradesco.parser.ts
import { BaseParser } from './base.parser.js';

export class BradescoParser extends BaseParser {
  protected readonly bankType = 'bradesco';

  protected extractCardNumber(text: string): string | null {
    // Implement Bradesco-specific pattern
  }

  protected extractInvoicePeriod(text: string) {
    // Implement Bradesco-specific pattern
  }

  protected extractTotalAmount(text: string): number | null {
    // Implement Bradesco-specific pattern
  }

  protected extractTransactions(text: string): RawTransaction[] {
    // Implement Bradesco-specific pattern
  }
}
```

2. **Add bank signature** to `bank.detector.ts`:
```typescript
const BANK_SIGNATURES = {
  // ...
  bradesco: [
    /Bradesco/i,
    /BANCO BRADESCO/i,
    // Other patterns
  ],
};
```

3. **Register parser** in `parser.factory.ts`:
```typescript
private static parsers = new Map([
  // ...
  ['bradesco', () => new BradescoParser()],
]);
```

4. **Add integration test** in `test/integration/parsers.integration.spec.ts`

5. **Done!** No changes to API, orchestrator, or other parsers.

## Testing Strategy

### Unit Tests
- Test each parser independently with fixture text
- Test BaseParser utilities (amount, date, installment parsing)
- Test BankDetector with sample texts
- Test ParserFactory with all registered banks

### Integration Tests
- Test with real PDFs from `setembro/` folder
- Verify end-to-end flow: PDF → JSON
- Test error handling (corrupted PDFs, unsupported banks)
- Test multi-card statements (Mercado Pago)

### Performance Tests
- Benchmark parsing time for different PDF sizes
- Test concurrent parsing (multiple users)
- Memory usage profiling

## Benefits of This Architecture

1. **Extensibility**: Add new banks without modifying existing code
2. **Maintainability**: Each parser is isolated and easy to update
3. **Testability**: Each component can be tested independently
4. **Reusability**: Common utilities shared across all parsers
5. **Clarity**: Clear separation of concerns
6. **Confidence Scoring**: Consistent quality metrics across all banks
7. **Multi-Card Support**: Built-in support for statements with multiple cards (MP)

## Implementation Status (Updated: 2025-10-20)

### ✅ Completed Components

#### Core Infrastructure
- ✅ **BaseParser** with common utilities ([base.parser.ts:17-152](../../packages/pdf-parser/src/parsers/base.parser.ts))
  - Amount parsing (Brazilian format)
  - Date parsing (multiple formats)
  - Installment extraction
  - Confidence scoring algorithm
  - `getBankType()` method for bank identification

- ✅ **Bank-Specific Parsers**
  - ✅ **NubankParser** - VALIDATED with real PDFs ([nubank.parser.ts](../../packages/pdf-parser/src/parsers/nubank.parser.ts))
    - Card pattern: `•••• 5494`
    - Invoice regex: `FATURA 06 OUT 2025`, `fatura de outubro`
    - Transaction extraction: 100% accuracy with 102 transactions
    - Installment detection working
  - ⚠️ **ItauParser** - Patterns need update after text normalization
  - ⚠️ **MercadoPagoParser** - UNBLOCKED, patterns need update after normalization

#### Text Extraction Pipeline (NEW - 2025-10-20)

**Architecture**: Multi-strategy extraction with intelligent fallback

- ✅ **TextExtractor** ([text.extractor.ts](../../packages/pdf-parser/src/extractors/text.extractor.ts))
  - Integrated with `TextExtractionOrchestrator`
  - Returns both original and normalized text
  - Includes extraction metadata (strategy, confidence, font profile)

- ✅ **Font Issue Detection** ([font-issue.detector.ts](../../packages/pdf-parser/src/detectors/font-issue.detector.ts))
  - Detects 5 types of font encoding issues
  - Pattern matching: `/g_d\d+_f\d+/` (fixed consistency bug)
  - Weighted confidence scoring
  - Profile classification: mercadopago-custom-font | generic-latin-fix | none

- ✅ **Text Normalization** ([text.normalizer.ts](../../packages/pdf-parser/src/normalizers/text.normalizer.ts))
  - **12 Mercado Pago Rules**: Currency, word reconstruction, character fixes
  - **2 Generic Latin Rules**: Space normalization
  - Rule registry system (extensible)
  - Applied rules tracking

- ✅ **Extraction Strategies** ([strategies/](../../packages/pdf-parser/src/strategies/))
  - **PdfjsNativeStrategy**: Native extraction with font detection
  - **PdfjsNormalizedStrategy**: Fallback with normalization (with caching fix)
  - Strategy pattern interface: `extract()`, `canHandle()`, `name`, `priority`

- ✅ **Orchestration** ([text-extraction.orchestrator.ts](../../packages/pdf-parser/src/extractors/text-extraction.orchestrator.ts))
  - Multi-strategy coordination
  - Automatic fallback based on confidence
  - Timeout protection
  - Best result selection
  - Graceful error handling

**Test Coverage**:
- ✅ 10 tests for font issue detector
- ✅ 20+ tests for text normalizer
- ✅ 10 tests for orchestrator
- ✅ Integration tests with real Nubank PDF

**Critical Bug Fixed** (2025-10-20):
- Issue: Font detection inconsistent across multiple PDF loads
- Root cause: PDF.js increments font IDs (`g_d0_f1` → `g_d1_f1`)
- Fix: Updated regex pattern + added strategy caching
- Result: Mercado Pago normalization now working (196 currency fixes, 39 transactions detected)

#### JSON Conversion
- ✅ **JSONConverter** ([json.converter.ts](../../packages/pdf-parser/src/converters/json.converter.ts))
  - Transforms `ParsedData` → `CreditCardImportJSON`
  - Card brand inference
  - Transaction mapping

#### API Layer
- ✅ **PDF Parser Routes** ([pdf-parser.routes.ts](../../packages/api/src/routes/pdf-parser.routes.ts))
  - `POST /pdf-parser/parse`
  - `POST /pdf-parser/validate`
  - File validation (10MB limit)
  - Rate limiting (10/hour)

### 🚧 Remaining Work

To complete centralized architecture:

#### High Priority
- [ ] **BankDetector** (`bank.detector.ts`)
  - Multi-signal detection (metadata, text patterns, structure)
  - Implement signatures for Nubank, Itaú, Mercado Pago
  - Confidence-based bank identification
  - **Status**: Not yet implemented; currently using hardcoded list in orchestrator

- [ ] **ParserFactory** (`parser.factory.ts`)
  - Dynamic parser instantiation
  - Parser registration system
  - `getSupportedBanks()` method
  - **Status**: Not yet implemented; parsers instantiated directly

- [ ] **Update Main Orchestrator** ([index.ts](../../packages/pdf-parser/src/index.ts))
  - Integrate BankDetector for automatic detection
  - Use ParserFactory instead of direct instantiation
  - Currently uses manual parser array with `canParse()` methods

- [ ] **Mercado Pago Parser Refinement**
  - Update patterns to work with normalized text
  - Add missing normalization rules (õ→D, 6→C, J/í in numbers)
  - Implement multi-card grouping
  - Add integration tests

- [ ] **Itaú Parser Refinement**
  - Test with normalized text
  - Update transaction extraction patterns
  - Handle character spacing issues
  - Add integration tests

#### Medium Priority
- [ ] **Enhance BaseParser**
  - Add abstract methods: `extractCardNumber()`, `extractInvoicePeriod()`, `extractTotalAmount()`
  - Standardize confidence calculation across parsers
  - Add common pattern library

- [ ] **Multi-Card Support**
  - Implement card grouping in MercadoPagoParser
  - Update JSON converter to handle multiple cards
  - Add tests for multi-card statements

#### Low Priority
- [ ] Performance optimization
- [ ] Additional bank support (Bradesco, Santander)
- [ ] Enhanced error reporting

### Architecture Diagram (Current State)

```
┌─────────────────────────────────────────────────────────────┐
│                        API Layer                            │
│  POST /pdf-parser/parse ✅                                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Main Parser (index.ts) ✅                      │
│  - File validation                                          │
│  - Calls TextExtractionOrchestrator                         │
│  - Manual bank detection (canParse)                         │
│  - Direct parser instantiation                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│         Text Extraction Orchestrator ✅                     │
│  - Strategy coordination (native + normalized)              │
│  - Font issue detection                                     │
│  - Text normalization                                       │
│  - Confidence-based fallback                                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│                    Base Parser ✅                           │
│  - Amount/date/installment parsing                          │
│  - Confidence scoring                                       │
└──────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────┬──────────────────┬─────────────────────┐
│  Nubank ✅       │  Itaú ⚠️         │  Mercado Pago ⚠️    │
│  100% validated  │  Needs update    │  Needs update       │
└──────────────────┴──────────────────┴─────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   JSON Converter ✅                         │
└─────────────────────────────────────────────────────────────┘
```

### Next Steps (Priority Order)

1. **Update Mercado Pago Parser** - Use normalized text, add integration tests
2. **Update Itaú Parser** - Test with normalized text, refine patterns
3. **Implement BankDetector** - Automatic bank identification
4. **Implement ParserFactory** - Dynamic parser creation
5. **Refactor Main Orchestrator** - Use BankDetector + ParserFactory
