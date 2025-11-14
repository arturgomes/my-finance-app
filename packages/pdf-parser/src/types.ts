export type BankType = 'nubank' | 'itau' | 'mercadopago';

export type ParsedTransaction = {
  date: string;
  description: string;
  amount: number;
  category?: string;
  isInstallment?: boolean;
  installmentNumber?: number;
  totalInstallments?: number;
};

export type ParsedCardData = {
  lastFourDigits: string;
  limit?: number;
};

export type ParsedInvoice = {
  month: number;
  year: number;
  total: number;
  dueDate?: string;
};

export type ParsedData = {
  bank: BankType;
  card: ParsedCardData;
  invoice: ParsedInvoice;
  transactions: ParsedTransaction[];
};

export type FieldConfidence = {
  field: string;
  confidence: number;
  value: unknown;
  suggestion?: string;
};

export type ParseWarning = {
  field: string;
  message: string;
  suggestion?: string;
};

export type ParseResult = {
  success: boolean;
  data?: ParsedData;
  confidence: number;
  warnings: ParseWarning[];
  error?: {
    code: string;
    message: string;
    detectedBank?: string;
    supportedBanks?: string[];
    details?: Array<{
      strategy?: string;
      error: string;
      reason?: string;
    }>;
  };
  metadata: {
    processingTimeMs: number;
    pageCount: number;
    transactionCount: number;
  };
};

export type ExtractedText = {
  pages: string[];
  fullText: string;
  normalizedText?: string;
  pageCount: number;
  extractionMetadata?: {
    strategy: ExtractionStrategyName;
    confidence: number;
    fontIssueProfile: FontIssueProfile;
    appliedRules?: string[];
    processingTimeMs: number;
  };
};

// ===== Text Normalization Types =====

export type FontIssueProfile =
  | 'mercadopago-custom-font'
  | 'itau-spacing'
  | 'generic-latin-fix'
  | 'none';

export type ExtractionStrategyName = 'pdfjs-native' | 'pdfjs-normalized';

export type FontIssueDetectionResult = {
  profile: FontIssueProfile;
  confidence: number;
  detectedFonts: string[];
  detectedPatterns: string[];
};

export type ExtractionMetadata = {
  pageCount: number;
  fonts: string[];
  processingTimeMs: number;
  detectedBank?: BankType;
  extractionDate: Date;
};

export type ExtractionResult = {
  text: string;
  normalizedText?: string;
  confidence: number;
  strategy: ExtractionStrategyName;
  fontIssueProfile: FontIssueProfile;
  metadata: ExtractionMetadata;
  appliedRules?: string[];
};

export type NormalizationRule = {
  id: string;
  pattern: RegExp;
  replacement: string;
  description: string;
  enabled: boolean;
};

export type StrategyConfig = {
  enabled: boolean;
  timeout: number;
  priority: number;
  minConfidence: number;
};
