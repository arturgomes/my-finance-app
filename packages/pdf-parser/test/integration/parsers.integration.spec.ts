import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateImportJSON, parsePdfStatement } from '../../src';

const FIXTURES_DIR = resolve(__dirname, '../../../../setembro');

describe('PDF Parser Integration Tests', () => {
  describe('Nubank Parser', () => {
    it('should parse Nubank_2025-10-06.pdf successfully', async () => {
      const pdfPath = resolve(FIXTURES_DIR, 'Nubank_2025-10-06.pdf');
      const pdfBuffer = await readFile(pdfPath);

      const result = await parsePdfStatement(pdfBuffer, 'nubank');

      if (!result.success) {
        console.error('Parse failed:', result.error);
        console.error('Warnings:', result.warnings);
      }

      expect(result.success).toBe(true);
      if (!result.success || !result.data) return;

      // Verify card details
      expect(result.data.card.lastFourDigits).toMatch(/^\d{4}$/);
      expect(result.data.invoice.month).toBeGreaterThanOrEqual(1);
      expect(result.data.invoice.month).toBeLessThanOrEqual(12);
      expect(result.data.invoice.year).toBe(2025);

      // Verify has transactions
      expect(result.data.transactions.length).toBeGreaterThan(0);

      // Verify transaction structure
      const firstTransaction = result.data.transactions[0];
      expect(firstTransaction).toHaveProperty('date');
      expect(firstTransaction).toHaveProperty('description');
      expect(firstTransaction).toHaveProperty('amount');
      expect(firstTransaction.amount).toBeGreaterThan(0);

      // Verify total amount
      expect(result.data.invoice.total).toBeGreaterThan(0);

      // Verify confidence
      expect(result.confidence).toBeGreaterThan(0.5);

      console.log('\n=== Nubank Parser Results ===');
      console.log(`Card: **** ${result.data.card.lastFourDigits}`);
      console.log(`Period: ${result.data.invoice.month}/${result.data.invoice.year}`);
      console.log(`Total: R$ ${result.data.invoice.total.toFixed(2)}`);
      console.log(`Transactions: ${result.data.transactions.length}`);
      console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
      console.log('First 3 transactions:');
      result.data.transactions.slice(0, 3).forEach((t, i) => {
        console.log(`  ${i + 1}. ${t.date} - ${t.description} - R$ ${t.amount.toFixed(2)}`);
      });
    });

    it('should generate valid import JSON for Nubank statement', async () => {
      const pdfPath = resolve(FIXTURES_DIR, 'Nubank_2025-10-06.pdf');
      const pdfBuffer = await readFile(pdfPath);

      const parseResult = await parsePdfStatement(pdfBuffer, 'nubank');
      expect(parseResult.success).toBe(true);
      if (!parseResult.success) return;

      const importJSON = generateImportJSON(parseResult);

      if (!importJSON) {
        throw new Error('Failed to generate import JSON');
      }

      // Verify JSON structure
      expect(importJSON).toHaveProperty('cartao');
      expect(importJSON).toHaveProperty('transacoes');

      // Verify card
      expect(importJSON.cartao.bandeira).toBeTruthy();
      expect(importJSON.cartao.ultimosDigitos).toMatch(/^\d{4}$/);
      if (importJSON.cartao.limite) {
        expect(importJSON.cartao.limite).toBeGreaterThan(0);
      }

      // Verify transactions
      expect(importJSON.transacoes.length).toBeGreaterThan(0);

      const firstTx = importJSON.transacoes[0];
      expect(firstTx.data).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(firstTx.descricao).toBeTruthy();
      expect(firstTx.valor).toBeGreaterThan(0);
      expect(typeof firstTx.parcelada).toBe('boolean');
    });
  });

  describe('Itaú Parser', () => {
    it('should parse Fatura_MASTERCARD_100477334918_10-2025.pdf successfully', async () => {
      const pdfPath = resolve(FIXTURES_DIR, 'Fatura_MASTERCARD_100477334918_10-2025.pdf');
      const pdfBuffer = await readFile(pdfPath);

      const result = await parsePdfStatement(pdfBuffer, 'itau');

      expect(result.success).toBe(true);
      if (!result.success || !result.data) return;

      // Verify card details
      expect(result.data.card.lastFourDigits).toMatch(/^\d{4}$/);
      expect(result.data.invoice.month).toBeGreaterThanOrEqual(1);
      expect(result.data.invoice.month).toBeLessThanOrEqual(12);
      expect(result.data.invoice.year).toBe(2025);

      // Verify has transactions
      expect(result.data.transactions.length).toBeGreaterThan(0);

      // Verify installments are detected
      const installmentTx = result.data.transactions.find((t) => t.isInstallment);
      if (installmentTx && installmentTx.isInstallment) {
        expect(installmentTx.installmentNumber).toBeGreaterThan(0);
        expect(installmentTx.totalInstallments).toBeGreaterThan(0);
        expect(installmentTx.installmentNumber).toBeLessThanOrEqual(
          installmentTx.totalInstallments ?? 0
        );
      }

      console.log('\n=== Itaú Parser Results ===');
      console.log(`Card: **** ${result.data.card.lastFourDigits}`);
      console.log(`Period: ${result.data.invoice.month}/${result.data.invoice.year}`);
      console.log(`Total: R$ ${result.data.invoice.total.toFixed(2)}`);
      console.log(`Transactions: ${result.data.transactions.length}`);
      console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
      console.log('First 3 transactions:');
      result.data.transactions.slice(0, 3).forEach((t, i) => {
        const installmentInfo = t.isInstallment
          ? ` (${t.installmentNumber}/${t.totalInstallments})`
          : '';
        console.log(
          `  ${i + 1}. ${t.date} - ${t.description}${installmentInfo} - R$ ${t.amount.toFixed(2)}`
        );
      });
    });
  });

  describe('Mercado Pago Parser', () => {
    it('should parse mp-Fatura_MP_20250917.pdf successfully', async () => {
      const pdfPath = resolve(FIXTURES_DIR, 'mp-Fatura_MP_20250917.pdf');
      const pdfBuffer = await readFile(pdfPath);

      const result = await parsePdfStatement(pdfBuffer, 'mercadopago');

      expect(result.success).toBe(true);
      if (!result.success || !result.data) return;

      // Verify card details
      expect(result.data.card.lastFourDigits).toMatch(/^\d{4}$/);
      expect(result.data.invoice.month).toBeGreaterThanOrEqual(1);
      expect(result.data.invoice.month).toBeLessThanOrEqual(12);
      expect(result.data.invoice.year).toBe(2025);

      // Verify has transactions
      expect(result.data.transactions.length).toBeGreaterThan(0);

      console.log('\n=== Mercado Pago Parser Results ===');
      console.log(`Card: **** ${result.data.card.lastFourDigits}`);
      console.log(`Period: ${result.data.invoice.month}/${result.data.invoice.year}`);
      console.log(`Total: R$ ${result.data.invoice.total.toFixed(2)}`);
      console.log(`Transactions: ${result.data.transactions.length}`);
      console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
      console.log('First 3 transactions:');
      result.data.transactions.slice(0, 3).forEach((t, i) => {
        console.log(`  ${i + 1}. ${t.date} - ${t.description} - R$ ${t.amount.toFixed(2)}`);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle corrupted PDF gracefully', async () => {
      const corruptedBuffer = Buffer.from('This is not a PDF');

      const result = await parsePdfStatement(corruptedBuffer, 'nubank');

      expect(result.success).toBe(false);
      if (result.success) return;

      expect(result.error?.code).toBeTruthy();
      expect(result.error?.message).toBeTruthy();
    });

    it('should detect unsupported bank format', async () => {
      // Use a valid PDF but with wrong bank hint
      const pdfPath = resolve(FIXTURES_DIR, 'Nubank_2025-10-06.pdf');
      const pdfBuffer = await readFile(pdfPath);

      // Try parsing as Itaú (should have low confidence or fail)
      const result = await parsePdfStatement(pdfBuffer, 'itau');

      // Either fails or has low confidence
      if (result.success) {
        expect(result.confidence).toBeLessThan(0.5);
      } else {
        expect(result.error).toBeDefined();
      }
    });
  });
});
