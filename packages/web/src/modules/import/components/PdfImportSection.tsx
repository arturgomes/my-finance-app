import type {
  CreditCardImportJSON,
  ImportacaoResponse,
} from '@my-billings/shared/types/importacao.types';
import { useToast } from '../../../hooks/useToast';
import type { BankType } from '../../../services/pdf-parser.service';
import { pdfParserService } from '../../../services/pdf-parser.service';
import {
  createJsonFileFromParsedData,
  downloadParsedDataAsJson,
} from '../../../utils/pdf-import.utils';
import { useUploadCreditCard } from '../hooks/useImport';
import { usePdfParser } from '../hooks/usePdfParser';
import { ImportSummary } from './ImportSummary';
import { PdfReview } from './PdfReview';
import { PdfUploader } from './PdfUploader';

interface PdfImportSectionProps {
  currentImport: ImportacaoResponse | null;
  showSummary: boolean;
  onImportComplete: (result: ImportacaoResponse) => void;
  onSummaryClose: () => void;
}

export const PdfImportSection = ({
  currentImport,
  showSummary,
  onImportComplete,
  onSummaryClose,
}: PdfImportSectionProps) => {
  const toast = useToast();
  const pdfParser = usePdfParser();
  const uploadCreditCard = useUploadCreditCard();

  const handlePdfSelect = async (file: File, bankHint?: string, password?: string) => {
    const result = await pdfParser.parsePdf(file, bankHint as BankType | undefined, password);

    if (!result.success) {
      if (result.error.code === 'PASSWORD_PROTECTED') {
        toast.error({
          title: 'PDF Protegido por Senha',
          description: 'Clique em "PDF protegido por senha?" e digite a senha antes de processar.',
        });
        return;
      }

      toast.error({
        title: 'Erro ao processar PDF',
        description: pdfParserService.getErrorMessage(result.error.code),
      });
      return;
    }

    toast.success({
      title: 'PDF processado com sucesso!',
      description: `${result.metadata.transactionCount} transações extraídas`,
    });
  };

  const handlePdfImport = async (data: CreditCardImportJSON, selectedCardId?: string) => {
    try {
      const jsonFile = createJsonFileFromParsedData(data);
      const result = await uploadCreditCard.mutateAsync({
        file: jsonFile,
        cardId: selectedCardId,
      });

      onImportComplete(result);
      pdfParser.reset();

      if (result.status === 'concluido') {
        toast.success({
          title: 'Importação concluída!',
          description: `${result.registrosImportados} registros importados com sucesso.`,
        });
        return;
      }

      if (result.status === 'parcial') {
        toast.warning({
          title: 'Importação parcial',
          description: `${result.registrosImportados} registros importados, ${result.registrosErro} com erros.`,
        });
      }
    } catch (err) {
      toast.error({
        title: 'Erro ao importar dados',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
    }
  };

  const handlePdfDownload = (data: CreditCardImportJSON) => {
    downloadParsedDataAsJson(data);
  };

  return (
    <>
      {pdfParser.result ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <PdfReview
            bankDetected={pdfParser.result.data.bankDetected}
            confidence={pdfParser.result.data.confidence}
            parsedData={pdfParser.result.data.parsed}
            warnings={pdfParser.result.data.warnings}
            metadata={pdfParser.result.metadata}
            onImport={handlePdfImport}
            onDownloadJson={handlePdfDownload}
            onCancel={() => pdfParser.reset()}
          />
        </div>
      ) : (
        <div className="p-6 bg-white rounded-lg border border-gray-200">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Upload de Fatura em PDF</h2>
            <p className="text-sm text-gray-600">
              Envie uma fatura de cartão de crédito em PDF. O sistema extrairá automaticamente os
              dados das transações.
            </p>
          </div>

          <PdfUploader
            onFileSelect={handlePdfSelect}
            disabled={pdfParser.isParsing}
            isUploading={pdfParser.isParsing}
          />

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-sm font-medium text-blue-900 mb-2">Bancos Suportados</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>✓ Nubank</li>
              <li>✓ Itaú Mastercard</li>
              <li>✓ Mercado Pago</li>
            </ul>
            <p className="mt-3 text-xs text-blue-700">
              Apenas PDFs digitais (com texto) são suportados. PDFs escaneados não são suportados.
              PDFs protegidos por senha serão solicitados durante o processamento.
            </p>
          </div>
        </div>
      )}

      {showSummary && currentImport && (
        <div className="p-6 bg-white rounded-lg border border-gray-200">
          <ImportSummary
            importacao={currentImport}
            onClose={onSummaryClose}
            onViewTransactions={() => {
              window.location.href = '/transacoes';
            }}
          />
        </div>
      )}
    </>
  );
};
