import type { Importacao } from '@my-billings/shared';
import { formatDate } from '@my-billings/shared';

const TIPO_LABELS = {
  cartao: 'Cartão de Crédito',
  extrato: 'Extrato Bancário',
  boleto: 'Boletos',
} as const;

const STATUS_CONFIG = {
  concluido: {
    label: 'Concluído',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  processando: {
    label: 'Processando',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    icon: (
      <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    ),
  },
  erro: {
    label: 'Erro',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  parcial: {
    label: 'Parcial',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
} as const;

type ImportHistoryCardProps = {
  importacao: Importacao;
  onViewDetails: (importacao: Importacao) => void;
};

export function ImportHistoryCard({ importacao, onViewDetails }: ImportHistoryCardProps) {
  const statusConfig = STATUS_CONFIG[importacao.status];
  const successRate =
    importacao.totalRegistros > 0
      ? Math.round((importacao.registrosImportados / importacao.totalRegistros) * 100)
      : 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}
            >
              {statusConfig.icon}
              {statusConfig.label}
            </span>
            <span className="text-sm font-medium text-gray-700">
              {TIPO_LABELS[importacao.tipo]}
            </span>
          </div>

          {/* File Info */}
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-900 mb-1">{importacao.arquivoNome}</p>
            <p className="text-xs text-gray-500">{formatDate(importacao.createdAt)}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
            <div>
              <p className="text-xs text-gray-500">Total</p>
              <p className="text-sm font-semibold text-gray-900">{importacao.totalRegistros}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Importados</p>
              <p className="text-sm font-semibold text-green-600">
                {importacao.registrosImportados}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Duplicados</p>
              <p className="text-sm font-semibold text-yellow-600">
                {importacao.registrosDuplicados}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Erros</p>
              <p className="text-sm font-semibold text-red-600">{importacao.registrosErro}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-gray-700">Taxa de sucesso</span>
              <span className="text-xs font-medium text-gray-700">{successRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  successRate >= 90
                    ? 'bg-green-600'
                    : successRate >= 70
                      ? 'bg-yellow-600'
                      : 'bg-red-600'
                }`}
                style={{ width: `${successRate}%` }}
              />
            </div>
          </div>

          {/* Summary */}
          {importacao.resumo && (
            <div className="flex flex-wrap gap-3 text-xs text-gray-600">
              {importacao.resumo.transacoesCreated > 0 && (
                <span>
                  {importacao.resumo.transacoesCreated}{' '}
                  {importacao.resumo.transacoesCreated === 1 ? 'transação' : 'transações'}
                </span>
              )}
              {importacao.resumo.parcelasCreated && importacao.resumo.parcelasCreated > 0 && (
                <span>
                  {importacao.resumo.parcelasCreated}{' '}
                  {importacao.resumo.parcelasCreated === 1 ? 'parcela' : 'parcelas'}
                </span>
              )}
              {importacao.resumo.cartoesCreated && importacao.resumo.cartoesCreated > 0 && (
                <span>
                  {importacao.resumo.cartoesCreated}{' '}
                  {importacao.resumo.cartoesCreated === 1 ? 'cartão' : 'cartões'}
                </span>
              )}
              {importacao.resumo.contasCreated && importacao.resumo.contasCreated > 0 && (
                <span>
                  {importacao.resumo.contasCreated}{' '}
                  {importacao.resumo.contasCreated === 1 ? 'conta' : 'contas'}
                </span>
              )}
              {importacao.resumo.boletosCreated && importacao.resumo.boletosCreated > 0 && (
                <span>
                  {importacao.resumo.boletosCreated}{' '}
                  {importacao.resumo.boletosCreated === 1 ? 'boleto' : 'boletos'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <button
          type="button"
          onClick={() => onViewDetails(importacao)}
          className="ml-4 inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          Detalhes
        </button>
      </div>
    </div>
  );
}
