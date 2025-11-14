import { formatDate } from '@my-billings/shared';
import { useImportDetails } from '../hooks/useImportHistory';

const TIPO_LABELS = {
  cartao: 'Cartão de Crédito',
  extrato: 'Extrato Bancário',
  boleto: 'Boletos',
} as const;

const STATUS_LABELS = {
  concluido: 'Concluído',
  processando: 'Processando',
  erro: 'Erro',
  parcial: 'Parcial',
} as const;

type ImportDetailsModalProps = {
  importId: string;
  onClose: () => void;
};

export function ImportDetailsModal({ importId, onClose }: ImportDetailsModalProps) {
  const { data: importacao, isLoading, error } = useImportDetails(importId);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Detalhes da Importação</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg p-1"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="font-semibold">Erro ao carregar detalhes</p>
                <p className="text-sm mt-1">{error.message}</p>
              </div>
            )}

            {importacao && (
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                    <p className="text-sm text-gray-900">{TIPO_LABELS[importacao.tipo]}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <p className="text-sm text-gray-900">{STATUS_LABELS[importacao.status]}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Arquivo</label>
                    <p className="text-sm text-gray-900">{importacao.arquivoNome}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                    <p className="text-sm text-gray-900">{formatDate(importacao.createdAt)}</p>
                  </div>
                </div>

                {/* Statistics */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-1">Total de Registros</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {importacao.totalRegistros}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-sm text-green-600 mb-1">Importados</p>
                      <p className="text-2xl font-bold text-green-700">
                        {importacao.registrosImportados}
                      </p>
                    </div>
                    <div className="bg-yellow-50 rounded-lg p-4">
                      <p className="text-sm text-yellow-600 mb-1">Duplicados</p>
                      <p className="text-2xl font-bold text-yellow-700">
                        {importacao.registrosDuplicados}
                      </p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4">
                      <p className="text-sm text-red-600 mb-1">Erros</p>
                      <p className="text-2xl font-bold text-red-700">{importacao.registrosErro}</p>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                {importacao.resumo && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo</h3>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                      {importacao.resumo.transacoesCreated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Transações criadas:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {importacao.resumo.transacoesCreated}
                          </span>
                        </div>
                      )}
                      {importacao.resumo.parcelasCreated &&
                        importacao.resumo.parcelasCreated > 0 && (
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Parcelas criadas:</span>
                            <span className="text-sm font-medium text-gray-900">
                              {importacao.resumo.parcelasCreated}
                            </span>
                          </div>
                        )}
                      {importacao.resumo.cartoesCreated && importacao.resumo.cartoesCreated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Cartões criados:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {importacao.resumo.cartoesCreated}
                          </span>
                        </div>
                      )}
                      {importacao.resumo.contasCreated && importacao.resumo.contasCreated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Contas criadas:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {importacao.resumo.contasCreated}
                          </span>
                        </div>
                      )}
                      {importacao.resumo.boletosCreated && importacao.resumo.boletosCreated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Boletos criados:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {importacao.resumo.boletosCreated}
                          </span>
                        </div>
                      )}
                      {importacao.resumo.boletosUpdated && importacao.resumo.boletosUpdated > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Boletos atualizados:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {importacao.resumo.boletosUpdated}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Categorization Stats */}
                {importacao.resumo &&
                  (importacao.resumo.categorizacaoCustom ||
                    importacao.resumo.categorizacaoDefault ||
                    importacao.resumo.categorizacaoManual ||
                    importacao.resumo.categorizacaoNenhuma) && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Categorização</h3>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        {importacao.resumo.categorizacaoCustom &&
                          importacao.resumo.categorizacaoCustom > 0 && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Regras personalizadas:</span>
                              <span className="text-sm font-medium text-gray-900">
                                {importacao.resumo.categorizacaoCustom}
                              </span>
                            </div>
                          )}
                        {importacao.resumo.categorizacaoDefault &&
                          importacao.resumo.categorizacaoDefault > 0 && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Regras padrão:</span>
                              <span className="text-sm font-medium text-gray-900">
                                {importacao.resumo.categorizacaoDefault}
                              </span>
                            </div>
                          )}
                        {importacao.resumo.categorizacaoManual &&
                          importacao.resumo.categorizacaoManual > 0 && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Categorização manual:</span>
                              <span className="text-sm font-medium text-gray-900">
                                {importacao.resumo.categorizacaoManual}
                              </span>
                            </div>
                          )}
                        {importacao.resumo.categorizacaoNenhuma &&
                          importacao.resumo.categorizacaoNenhuma > 0 && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Sem categorização:</span>
                              <span className="text-sm font-medium text-gray-900">
                                {importacao.resumo.categorizacaoNenhuma}
                              </span>
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                {/* Balance Mismatch Warning */}
                {importacao.resumo?.balanceMismatch && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <svg
                        className="h-5 w-5 text-yellow-600 mt-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-yellow-800">
                          Divergência de Saldo Detectada
                        </h3>
                        <div className="mt-2 text-sm text-yellow-700">
                          <p>
                            Saldo calculado: R${' '}
                            {importacao.resumo.saldoCalculado?.toFixed(2) || '0.00'}
                          </p>
                          <p>
                            Saldo esperado: R${' '}
                            {importacao.resumo.saldoEsperado?.toFixed(2) || '0.00'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Errors */}
                {importacao.erros && importacao.erros.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Erros</h3>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-3">
                      {importacao.erros.map((erro, index) => (
                        <div key={index} className="text-sm">
                          {erro.linha && (
                            <span className="font-medium text-red-900">Linha {erro.linha}: </span>
                          )}
                          {erro.campo && (
                            <span className="font-medium text-red-900">{erro.campo} - </span>
                          )}
                          <span className="text-red-700">{erro.erro}</span>
                          {erro.valor && (
                            <span className="block text-red-600 mt-1 font-mono text-xs">
                              Valor: {erro.valor}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
