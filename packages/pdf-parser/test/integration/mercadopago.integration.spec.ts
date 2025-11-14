import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import { convertToImportJSON } from '../../src/converters/json.converter.js';
import { extractTextFromPdf } from '../../src/extractors/text.extractor.js';
import { MercadoPagoParser } from '../../src/parsers/mercadopago.parser.js';

describe('Mercado Pago Parser Integration', () => {
  const testPdfPath = path.join(process.cwd(), '../../setembro/mp-Fatura_MP_20250917.pdf');

  it('should extract and parse Mercado Pago statement successfully', async () => {
    // Check if test PDF exists
    if (!fs.existsSync(testPdfPath)) {
      console.warn(`⚠️ Test PDF not found: ${testPdfPath}`);
      return;
    }

    const pdfBuffer = fs.readFileSync(testPdfPath);
    const extractedText = await extractTextFromPdf(pdfBuffer);

    // Verify extraction metadata
    expect(extractedText.extractionMetadata).toBeDefined();
    console.log('\n📊 Extraction Metadata:');
    console.log(`  Strategy: ${extractedText.extractionMetadata?.strategy}`);
    console.log(`  Profile: ${extractedText.extractionMetadata?.fontIssueProfile}`);
    console.log(
      `  Confidence: ${Math.round((extractedText.extractionMetadata?.confidence || 0) * 100)}%`
    );

    const parser = new MercadoPagoParser();

    // Verify parser can handle this PDF
    expect(parser.canParse(extractedText)).toBe(true);

    // Parse the statement
    const result = parser.parse(extractedText);

    // Verify parsing success
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();

    if (result.success && result.data) {
      console.log('\n💳 Card Info:');
      console.log(`  Last 4: ${result.data.card.lastFourDigits}`);
      console.log(`  Limit: R$ ${result.data.card.limit || 'N/A'}`);

      console.log('\n📅 Invoice Info:');
      console.log(`  Period: ${result.data.invoice.month}/${result.data.invoice.year}`);
      console.log(`  Total: R$ ${result.data.invoice.total}`);
      console.log(`  Due Date: ${result.data.invoice.dueDate || 'N/A'}`);

      console.log(`\n📋 Transactions: ${result.data.transactions.length}`);

      // Basic validations
      expect(result.data.card.lastFourDigits).toMatch(/^\d{4}$/);
      expect(result.data.invoice.month).toBeGreaterThanOrEqual(1);
      expect(result.data.invoice.month).toBeLessThanOrEqual(12);
      expect(result.data.invoice.year).toBeGreaterThan(2020);
      expect(result.data.invoice.total).toBeGreaterThan(0);
      expect(result.data.transactions.length).toBeGreaterThan(0);

      // Specific validations for the test PDF (setembro/mp-Fatura_MP_20250917.pdf)
      expect(result.data.card.lastFourDigits).toBe('0848');
      expect(result.data.invoice.month).toBe(9); // September, not August
      expect(result.data.invoice.year).toBe(2025);
      expect(result.data.invoice.total).toBeCloseTo(13482.65, 2);
      expect(result.data.transactions.length).toBeGreaterThanOrEqual(35); // Should extract 35+ transactions

      // Show sample transactions
      if (result.data.transactions.length > 0) {
        console.log('\nSample transactions (first 5):');
        for (const tx of result.data.transactions.slice(0, 5)) {
          const installment = tx.isInstallment
            ? ` (${tx.installmentNumber}/${tx.totalInstallments})`
            : '';
          console.log(
            `  ${tx.date} - ${tx.description.substring(0, 30)}${installment} - R$ ${tx.amount}`
          );
        }
      }

      // Verify confidence score
      expect(result.confidence).toBeGreaterThan(0);
      console.log(`\n✅ Confidence: ${Math.round(result.confidence * 100)}%`);

      // Generate import JSON
      const importJSON = convertToImportJSON(result.data);
      expect(importJSON).toBeDefined();
      expect(importJSON.cartao).toBeDefined();
      expect(importJSON.cartao.ultimosDigitos).toBe(result.data.card.lastFourDigits);
      expect(importJSON.cartao.bandeira).toBe('mastercard');
      expect(importJSON.transacoes.length).toBeGreaterThan(0);
      expect(importJSON.transacoes.length).toBe(result.data.transactions.length);

      console.log('\n✅ Import JSON generated successfully');
    }
  }, 30000); // 30s timeout for PDF processing
});
