import type { CreditCardImportJSON } from '@my-billings/shared/types/importacao.types';
import { getToken } from '../core/auth/auth.client';
import { api } from './api';

export type BankType = 'nubank' | 'itau' | 'mercadopago';

export type ParsedPdfWarning = {
  field: string;
  message: string;
  suggestion?: string;
};

export type ParsePdfSuccessResponse = {
  success: true;
  data: {
    bankDetected: BankType;
    confidence: number;
    parsed: CreditCardImportJSON;
    warnings?: ParsedPdfWarning[];
  };
  metadata: {
    processingTimeMs: number;
    pageCount: number;
    transactionCount: number;
  };
};

export type ParsePdfErrorCode =
  | 'NO_FILE'
  | 'INVALID_FILE_TYPE'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_BANK'
  | 'CORRUPTED_PDF'
  | 'PASSWORD_PROTECTED'
  | 'SCANNED_PDF'
  | 'JSON_CONVERSION_FAILED'
  | 'INTERNAL_ERROR';

export type ParsePdfErrorResponse = {
  success: false;
  error: {
    code: ParsePdfErrorCode;
    message: string;
    detectedBank?: string;
    supportedBanks?: BankType[];
  };
};

export type ParsePdfResponse = ParsePdfSuccessResponse | ParsePdfErrorResponse;

export type ValidationError = {
  field: string;
  message: string;
};

export type ValidateJsonResponse = {
  valid: boolean;
  errors: ValidationError[];
};

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const pdfParserService = {
  async parsePdf(file: File, bankHint?: BankType, password?: string): Promise<ParsePdfResponse> {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: `File size exceeds ${MAX_FILE_SIZE_MB}MB limit`,
        },
      };
    }

    if (file.type !== 'application/pdf') {
      return {
        success: false,
        error: {
          code: 'INVALID_FILE_TYPE',
          message: 'Only PDF files are supported',
        },
      };
    }

    const formData = new FormData();
    formData.append('file', file);

    if (password) {
      formData.append('password', password);
    }

    const endpoint = bankHint ? `/pdf-parser/parse?bankHint=${bankHint}` : '/pdf-parser/parse';

    try {
      const token = getToken();
      const headers: Record<string, string> = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3333'}${endpoint}`,
        {
          method: 'POST',
          body: formData,
          headers,
        }
      );

      const data = await response.json();
      return data as ParsePdfResponse;
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'An unexpected error occurred',
        },
      };
    }
  },

  async validateJson(data: CreditCardImportJSON): Promise<ValidateJsonResponse> {
    try {
      const response = await api.post<ValidateJsonResponse>('/pdf-parser/validate', data);
      return response.data;
    } catch (error) {
      return {
        valid: false,
        errors: [
          {
            field: 'root',
            message: error instanceof Error ? error.message : 'Validation failed',
          },
        ],
      };
    }
  },

  getErrorMessage(errorCode: ParsePdfErrorCode): string {
    const messages: Record<ParsePdfErrorCode, string> = {
      NO_FILE: 'Nenhum arquivo foi enviado',
      INVALID_FILE_TYPE: 'Apenas arquivos PDF são aceitos',
      FILE_TOO_LARGE: `Arquivo muito grande. Tamanho máximo: ${MAX_FILE_SIZE_MB}MB`,
      UNSUPPORTED_BANK: 'Banco não suportado. Bancos aceitos: Nubank, Itaú, Mercado Pago',
      CORRUPTED_PDF: 'O arquivo PDF está corrompido. Tente fazer o download novamente',
      PASSWORD_PROTECTED: 'PDF protegido por senha. Remova a proteção primeiro',
      SCANNED_PDF: 'PDF escaneado não é suportado. Apenas PDFs digitais com texto',
      JSON_CONVERSION_FAILED: 'Falha ao converter os dados extraídos',
      INTERNAL_ERROR: 'Erro interno do servidor',
    };

    return messages[errorCode] || 'Erro desconhecido';
  },

  getBankDisplayName(bank: BankType): string {
    const names: Record<BankType, string> = {
      nubank: 'Nubank',
      itau: 'Itaú',
      mercadopago: 'Mercado Pago',
    };

    return names[bank];
  },

  formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  },
};
