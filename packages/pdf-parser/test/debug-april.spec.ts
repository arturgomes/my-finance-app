import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import { extractTextFromPdf } from '../src/extractors/text.extractor.js';
import { ItauParser } from '../src/parsers/itau.parser.js';

describe('Debug April PDF', () => {
  const testPdfPath = path.join(
    process.cwd(),
    '../../setembro/Fatura_MASTERCARD_100477334918_04-2025.pdf'
  );

  it('should parse April PDF with password', async () => {
    if (!fs.existsSync(testPdfPath)) {
      console.warn(`⚠️ Test PDF not found: ${testPdfPath}`);
      return;
    }

    const pdfBuffer = fs.readFileSync(testPdfPath);
    const extractedText = await extractTextFromPdf(pdfBuffer, '06516');

    console.log('\n📄 Extracted Text (first 2000 chars):');
    console.log(extractedText.fullText.substring(0, 2000));

    console.log('\n🔍 Searching for due date patterns:');
    const vencimentoMatches = extractedText.fullText.match(/vencimento[^\n]{0,100}/gi);
    if (vencimentoMatches) {
      console.log('Found vencimento patterns:');
      vencimentoMatches.forEach((m, i) => console.log(`  ${i + 1}. ${m}`));
    }

    const parser = new ItauParser();
    const result = parser.parse(extractedText);

    console.log(`\n📋 Parse Result:`);
    console.log(`  Success: ${result.success ? '✅' : '❌'}`);
    console.log(`  Confidence: ${Math.round(result.confidence * 100)}%`);
    console.log(`  Errors: ${result.errors.join(', ')}`);

    if (result.data) {
      console.log('\n📅 Invoice Info:');
      console.log(`  Period: ${result.data.invoice.month}/${result.data.invoice.year}`);
      console.log(`  Total: R$ ${result.data.invoice.total}`);
      console.log(`  Due Date: ${result.data.invoice.dueDate || 'N/A'}`);
    }

    // Assertions
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.invoice.dueDate).toBe('2025-04-15');
    expect(result.data?.invoice.month).toBe(4);
    expect(result.data?.invoice.year).toBe(2025);
    expect(result.data?.invoice.total).toBe(9245.1);
  }, 30000);
});
