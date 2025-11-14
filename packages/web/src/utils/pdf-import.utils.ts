import type { CreditCardImportJSON } from '@my-billings/shared/types/importacao.types';
import type { BankType } from '../services/pdf-parser.service';
import { pdfParserService } from '../services/pdf-parser.service';

export type PdfParseHandler = (file: File, bankHint?: BankType) => Promise<void>;

export type PdfImportHandlerOptions = {
  onSuccess: (jsonData: CreditCardImportJSON) => Promise<void>;
  onError: (error: Error) => void;
};

/**
 * Parses a PDF file and extracts credit card transaction data
 */
export async function parsePdfFile(file: File, bankHint?: BankType): Promise<CreditCardImportJSON> {
  const result = await pdfParserService.parsePdf(file, bankHint);

  if (!result.success) {
    const errorMessage = pdfParserService.getErrorMessage(result.error.code);
    throw new Error(errorMessage);
  }

  return result.data.parsed;
}

/**
 * Downloads parsed data as a JSON file
 */
export function downloadParsedDataAsJson(data: CreditCardImportJSON): void {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  const fileName = `${data.cartao.bandeira}-${data.cartao.ultimosDigitos}-${new Date().toISOString().slice(0, 10)}.json`;

  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Converts parsed credit card data to a JSON file for upload
 */
export function createJsonFileFromParsedData(data: CreditCardImportJSON): File {
  const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  return new File([jsonBlob], 'parsed-statement.json', { type: 'application/json' });
}

/**
 * Gets a user-friendly display name for a bank
 */
export function getBankDisplayName(bank: BankType): string {
  return pdfParserService.getBankDisplayName(bank);
}

/**
 * Formats file size in bytes to human-readable format
 */
export function formatFileSize(bytes: number): string {
  return pdfParserService.formatFileSize(bytes);
}

/**
 * Supported banks for PDF parsing
 */
export const SUPPORTED_BANKS: Array<{ value: BankType; label: string }> = [
  { value: 'nubank', label: 'Nubank' },
  { value: 'itau', label: 'Itaú' },
  { value: 'mercadopago', label: 'Mercado Pago' },
];

/**
 * Maximum PDF file size in MB
 */
export const MAX_PDF_SIZE_MB = 10;

/**
 * Maximum PDF file size in bytes
 */
export const MAX_PDF_SIZE_BYTES = MAX_PDF_SIZE_MB * 1024 * 1024;
