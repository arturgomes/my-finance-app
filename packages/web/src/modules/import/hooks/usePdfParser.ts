import { useState } from 'react';
import type { ParsePdfSuccessResponse } from '@/services/pdf-parser.service';
import { pdfParserService } from '@/services/pdf-parser.service';
import type { BankType } from '@/utils/pdf-import.utils';

type PasswordProtectedFile = {
  file: File;
  bankHint?: BankType;
  attempt: number;
};

export const usePdfParser = () => {
  const [isParsing, setIsParsing] = useState(false);
  const [result, setResult] = useState<ParsePdfSuccessResponse | null>(null);
  const [passwordProtectedFile, setPasswordProtectedFile] = useState<PasswordProtectedFile | null>(
    null
  );

  const parsePdf = async (file: File, bankHint?: BankType, password?: string) => {
    setIsParsing(true);
    setResult(null);

    try {
      const parseResult = await pdfParserService.parsePdf(file, bankHint, password);

      if (!parseResult.success) {
        if (parseResult.error.code === 'PASSWORD_PROTECTED') {
          setPasswordProtectedFile({
            file,
            bankHint,
            attempt: passwordProtectedFile?.attempt ? passwordProtectedFile.attempt + 1 : 1,
          });
          setIsParsing(false);
          return parseResult;
        }

        setPasswordProtectedFile(null);
        setIsParsing(false);
        return parseResult;
      }

      setResult(parseResult);
      setPasswordProtectedFile(null);
      setIsParsing(false);
      return parseResult;
    } catch (error) {
      setPasswordProtectedFile(null);
      setIsParsing(false);
      throw error;
    }
  };

  const handlePasswordSubmit = (password: string) => {
    if (passwordProtectedFile) {
      return parsePdf(passwordProtectedFile.file, passwordProtectedFile.bankHint, password);
    }
  };

  const handlePasswordCancel = () => {
    setPasswordProtectedFile(null);
    setIsParsing(false);
  };

  const reset = () => {
    setResult(null);
    setPasswordProtectedFile(null);
    setIsParsing(false);
  };

  return {
    isParsing,
    result,
    passwordProtectedFile,
    parsePdf,
    handlePasswordSubmit,
    handlePasswordCancel,
    reset,
  };
};
