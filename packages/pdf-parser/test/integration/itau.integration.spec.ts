import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import { convertToImportJSON } from '../../src/converters/json.converter.js';
import { extractTextFromPdf } from '../../src/extractors/text.extractor.js';
import { ItauParser } from '../../src/parsers/itau.parser.js';

describe('Itaú Parser Integration', () => {
  const testPdfPath = path.join(
    process.cwd(),
    '../../setembro/Fatura_MASTERCARD_100477334918_10-2025.pdf'
  );

  it('should recognize Itaú PDF format', async () => {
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

    const parser = new ItauParser();

    // Verify parser can recognize this PDF
    expect(parser.canParse(extractedText)).toBe(true);
    console.log('✅ Parser recognizes Itaú format');

    // Attempt to parse
    const result = parser.parse(extractedText);

    console.log(`\n📋 Parse Result:`);
    console.log(`  Success: ${result.success ? '✅' : '❌'}`);
    console.log(`  Confidence: ${Math.round(result.confidence * 100)}%`);

    if (result.success) {
      // If parsing succeeds (with complete PDF), validate the data
      expect(result.data).toBeDefined();

      if (result.data) {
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

        // Generate import JSON
        const importJSON = convertToImportJSON(result.data);
        expect(importJSON).toBeDefined();
        expect(importJSON.cartao.bandeira).toBe('mastercard');

        console.log('\n✅ Import JSON generated successfully');
      }
    } else {
      console.log(`  Errors: ${result.errors.join(', ')}`);
      console.log('\n⚠️ NOTE: This PDF starts with "Continua..." indicating');
      console.log('   it is missing the first page(s) with card information.');
      console.log('   This is expected behavior - the parser correctly identifies');
      console.log('   the format but cannot extract data from incomplete PDF.');

      // Verify the error is about missing card info (expected for incomplete PDF)
      expect(result.errors.some((e) => e.includes('Card number'))).toBe(true);
    }
  }, 30000); // 30s timeout for PDF processing
});
