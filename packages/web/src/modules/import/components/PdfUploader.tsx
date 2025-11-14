import { Button } from '@my-billings/ui';
import { useEffect, useId, useRef, useState } from 'react';
import type { BankType } from '@/services/pdf-parser.service';
import {
  formatFileSize,
  MAX_PDF_SIZE_BYTES,
  MAX_PDF_SIZE_MB,
  SUPPORTED_BANKS,
} from '@/utils/pdf-import.utils';
import { checkIfPdfIsPasswordProtected } from '@/utils/pdf-password-detection';

type PdfUploaderProps = {
  onFileSelect: (file: File, bankHint?: BankType, password?: string) => void;
  disabled?: boolean;
  isUploading?: boolean;
};

export const PdfUploader = ({
  onFileSelect,
  disabled = false,
  isUploading = false,
  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: Component handles file upload with multiple states
}: PdfUploaderProps) => {
  const uploadId = useId();
  const bankSelectId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [bankHint, setBankHint] = useState<BankType | undefined>(undefined);
  const [password, setPassword] = useState('');
  const [showPasswordField, setShowPasswordField] = useState(false);
  const [isCheckingPassword, setIsCheckingPassword] = useState(false);
  const [isPasswordProtected, setIsPasswordProtected] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if PDF is password-protected when file is selected
  useEffect(() => {
    if (!selectedFile) {
      setIsPasswordProtected(false);
      setShowPasswordField(false);
      return;
    }

    const checkPassword = async () => {
      setIsCheckingPassword(true);
      const result = await checkIfPdfIsPasswordProtected(selectedFile);
      setIsCheckingPassword(false);

      if (result.error) {
        console.warn('Error checking PDF password:', result.error);
        // Don't show error to user, just don't auto-show password field
        return;
      }

      setIsPasswordProtected(result.isPasswordProtected);
      if (result.isPasswordProtected) {
        setShowPasswordField(true);
      }
    };

    checkPassword();
  }, [selectedFile]);

  const validateFile = (file: File): string | null => {
    if (file.type !== 'application/pdf') {
      return 'Apenas arquivos PDF são permitidos';
    }

    if (file.size > MAX_PDF_SIZE_BYTES) {
      return `Arquivo muito grande. Tamanho máximo: ${MAX_PDF_SIZE_MB}MB`;
    }

    return null;
  };

  const handleFile = (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setSelectedFile(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) {
      return;
    }

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleParseClick = () => {
    if (!selectedFile) {
      return;
    }
    onFileSelect(selectedFile, bankHint, password || undefined);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setError(null);
    setBankHint(undefined);
    setPassword('');
    setShowPasswordField(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <label
        htmlFor={uploadId}
        className={`
          block border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-400'}
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          id={uploadId}
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileInputChange}
          className="hidden"
          disabled={disabled}
          aria-label="Selecione um arquivo PDF para upload"
        />

        {isUploading ? (
          <div className="space-y-2">
            <div className="animate-spin mx-auto h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
            <p className="text-sm text-gray-600">Extraindo dados do PDF...</p>
          </div>
        ) : selectedFile ? (
          <div className="space-y-3">
            <svg
              className="mx-auto h-12 w-12 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleClearFile();
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Selecionar outro arquivo
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex text-sm text-gray-600 justify-center">
              <span className="relative cursor-pointer rounded-md font-medium text-blue-600 hover:text-blue-500">
                Clique para selecionar
              </span>
              <p className="pl-1">ou arraste e solte</p>
            </div>
            <p className="text-xs text-gray-500">Arquivo PDF (máx. {MAX_PDF_SIZE_MB}MB)</p>
          </div>
        )}
      </label>

      {/* Error Message */}
      {error && (
        <div className="rounded-md bg-red-50 p-3 border border-red-200">
          <div className="flex">
            <svg
              className="h-5 w-5 text-red-400"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <p className="ml-3 text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Bank Selection (Optional) */}
      {selectedFile && !error && (
        <div className="space-y-2">
          <label htmlFor={bankSelectId} className="block text-sm font-medium text-gray-700">
            Banco (opcional)
          </label>
          <select
            id={bankSelectId}
            value={bankHint || ''}
            onChange={(e) => setBankHint((e.target.value as BankType) || undefined)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
            disabled={disabled || isUploading}
          >
            <option value="">Detectar automaticamente</option>
            {SUPPORTED_BANKS.map((bank) => (
              <option key={bank.value} value={bank.value}>
                {bank.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500">
            Ajuda a melhorar a precisão da extração se você souber o banco
          </p>
        </div>
      )}

      {/* Password Field (Optional) */}
      {selectedFile && !error && (
        <div className="space-y-2">
          {isCheckingPassword ? (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
              Verificando se o PDF está protegido por senha...
            </div>
          ) : showPasswordField ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="pdf-password" className="block text-sm font-medium text-gray-700">
                  Senha do PDF {isPasswordProtected && <span className="text-red-600">*</span>}
                </label>
                {!isPasswordProtected && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordField(false);
                      setPassword('');
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700"
                    disabled={disabled || isUploading}
                  >
                    Remover
                  </button>
                )}
              </div>
              {isPasswordProtected && (
                <div className="rounded-md bg-yellow-50 p-2 border border-yellow-200">
                  <p className="text-xs text-yellow-800 flex items-center gap-1">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Este PDF está protegido por senha. Por favor, digite a senha para continuar.
                  </p>
                </div>
              )}
              <input
                id="pdf-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                placeholder={
                  isPasswordProtected
                    ? 'Digite a senha (obrigatório)'
                    : 'Digite a senha se o PDF estiver protegido'
                }
                disabled={disabled || isUploading}
                autoComplete="off"
                autoFocus={isPasswordProtected}
              />
              {!isPasswordProtected && (
                <p className="text-xs text-gray-500">Deixe em branco se o PDF não tiver senha</p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowPasswordField(true)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              disabled={disabled || isUploading}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              PDF protegido por senha?
            </button>
          )}
        </div>
      )}

      {/* Parse Button */}
      {selectedFile && !error && (
        <Button
          type="button"
          onClick={handleParseClick}
          disabled={
            disabled ||
            isUploading ||
            isCheckingPassword ||
            (isPasswordProtected && !password.trim())
          }
          variant="primary"
          fullWidth
          size="lg"
        >
          {isUploading
            ? 'Processando...'
            : isCheckingPassword
              ? 'Verificando...'
              : 'Extrair Dados do PDF'}
        </Button>
      )}
    </div>
  );
};
