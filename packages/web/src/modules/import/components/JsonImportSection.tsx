import type { ImportacaoResponse } from '@my-billings/shared/types/importacao.types';
import { useToast } from '../../../hooks/useToast';
import { useUploadBankStatement, useUploadBoleto, useUploadCreditCard } from '../hooks/useImport';
import { ImportSummary } from './ImportSummary';
import type { TabType } from './ImportTabs';
import { UploadZone } from './UploadZone';

interface JsonImportSectionProps {
  tabType: TabType;
  currentImport: ImportacaoResponse | null;
  showSummary: boolean;
  onImportComplete: (result: ImportacaoResponse) => void;
  onSummaryClose: () => void;
}

const EXAMPLE_CREDIT_CARD = {
  cartao: {
    bandeira: 'visa',
    ultimosDigitos: '1234',
    nome: 'Cartão Nubank',
    limite: 5000.0,
    diaVencimento: 10,
    diaFechamento: 5,
  },
  transacoes: [
    {
      data: '2025-01-05',
      descricao: 'UBER *TRIP',
      valor: 25.5,
      estabelecimento: 'UBER',
    },
    {
      data: '2025-01-10',
      descricao: 'NOTEBOOK DELL',
      valor: 3600.0,
      parcelada: true,
      numeroParcelas: 12,
      parcelaAtual: 1,
    },
  ],
};

const EXAMPLE_BANK_STATEMENT = {
  conta: {
    banco: 'Nubank',
    numeroConta: '12345-6',
    tipo: 'corrente',
    nome: 'Conta Corrente',
  },
  extrato: {
    dataInicio: '2025-01-01',
    dataFim: '2025-01-31',
    saldoInicial: 1000.0,
    saldoFinal: 1520.0,
  },
  transacoes: [
    {
      data: '2025-01-05',
      descricao: 'Salário',
      valor: 5000.0,
      tipo: 'receita',
    },
    {
      data: '2025-01-10',
      descricao: 'Pagamento Cartão',
      valor: -1500.0,
      tipo: 'despesa',
    },
  ],
};

const EXAMPLE_BOLETO = {
  boletos: [
    {
      codigoBarras: '34191790010104351004791020150008196610000001234',
      valor: 150.0,
      dataVencimento: '2025-02-10',
      descricao: 'Conta de Luz - Janeiro/2025',
      tipo: 'luz',
      beneficiario: 'CEMIG',
    },
  ],
};

const TAB_CONTENT = {
  cartao: {
    title: 'Upload de Fatura de Cartão (JSON)',
    description: 'Envie um arquivo JSON contendo os dados da fatura do cartão de crédito',
    example: EXAMPLE_CREDIT_CARD,
  },
  extrato: {
    title: 'Upload de Extrato Bancário (JSON)',
    description: 'Envie um arquivo JSON contendo as transações do extrato bancário',
    example: EXAMPLE_BANK_STATEMENT,
  },
  boleto: {
    title: 'Upload de Boletos (JSON)',
    description: 'Envie um arquivo JSON contendo os dados dos boletos',
    example: EXAMPLE_BOLETO,
  },
} as const;

export const JsonImportSection = ({
  tabType,
  currentImport,
  showSummary,
  onImportComplete,
  onSummaryClose,
}: JsonImportSectionProps) => {
  const toast = useToast();
  const uploadCreditCard = useUploadCreditCard();
  const uploadBankStatement = useUploadBankStatement();
  const uploadBoleto = useUploadBoleto();

  const isUploading =
    uploadCreditCard.isPending || uploadBankStatement.isPending || uploadBoleto.isPending;

  const handleFileSelect = async (file: File) => {
    try {
      let result: ImportacaoResponse;

      if (tabType === 'cartao') {
        result = await uploadCreditCard.mutateAsync({ file });
      } else if (tabType === 'extrato') {
        result = await uploadBankStatement.mutateAsync(file);
      } else if (tabType === 'boleto') {
        result = await uploadBoleto.mutateAsync(file);
      } else {
        return;
      }

      onImportComplete(result);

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
        return;
      }

      toast.error({
        title: 'Erro na importação',
        description: 'Verifique os detalhes do erro na aba de histórico.',
      });
    } catch (err) {
      toast.error({
        title: 'Erro ao processar arquivo',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
    }
  };

  const content = TAB_CONTENT[tabType as keyof typeof TAB_CONTENT];

  return (
    <>
      <div className="p-6 bg-white rounded-lg border border-gray-200">
        <h2 className="mb-4 text-xl font-semibold">{content.title}</h2>
        <p className="mb-6 text-sm text-gray-600">{content.description}</p>

        <UploadZone
          onFileSelect={handleFileSelect}
          disabled={isUploading}
          isUploading={isUploading}
        />

        <details className="mt-6">
          <summary className="text-sm font-medium text-gray-700 cursor-pointer hover:text-gray-900">
            Ver exemplo de formato JSON
          </summary>
          <div className="p-4 mt-3 bg-gray-50 rounded-lg">
            <pre className="overflow-x-auto text-xs">
              {JSON.stringify(content.example, null, 2)}
            </pre>
          </div>
        </details>
      </div>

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
