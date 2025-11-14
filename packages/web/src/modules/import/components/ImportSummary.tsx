import type { ImportacaoResponse } from '@my-billings/shared/types/importacao.types';
import { Button } from '@my-billings/ui';

type ImportSummaryProps = {
  importacao: ImportacaoResponse;
  onClose: () => void;
  onViewTransactions?: () => void;
};

export const ImportSummary = ({ importacao, onClose, onViewTransactions }: ImportSummaryProps) => {
  const {
    status,
    totalRegistros,
    registrosImportados,
    registrosDuplicados,
    registrosErro,
    erros,
    resumo,
  } = importacao;

  const isSuccess = status === 'concluido';
  const isPartial = status === 'parcial';
  const isError = status === 'erro';

  const successRate = totalRegistros > 0 ? (registrosImportados / totalRegistros) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <div className="flex items-center gap-3">
        {isSuccess && (
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Ícone de sucesso</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        )}
        {isPartial && (
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Ícone de aviso</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        )}
        {isError && (
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Ícone de erro</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold">
            {isSuccess && 'Importação Concluída com Sucesso'}
            {isPartial && 'Importação Parcialmente Concluída'}
            {isError && 'Erro na Importação'}
          </h3>
          <p className="text-sm text-gray-600">
            {isSuccess && `${registrosImportados} de ${totalRegistros} registros importados`}
            {isPartial &&
              `${registrosImportados} de ${totalRegistros} registros importados com ${registrosErro} erros`}
            {isError && `Falha ao processar ${totalRegistros} registros`}
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Total</p>
          <p className="text-2xl font-bold text-blue-900">{totalRegistros}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Importados</p>
          <p className="text-2xl font-bold text-green-900">{registrosImportados}</p>
        </div>
        {registrosDuplicados > 0 && (
          <div className="bg-yellow-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Duplicados</p>
            <p className="text-2xl font-bold text-yellow-900">{registrosDuplicados}</p>
          </div>
        )}
        {registrosErro > 0 && (
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Erros</p>
            <p className="text-2xl font-bold text-red-900">{registrosErro}</p>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {!isError && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Taxa de Sucesso</span>
            <span className="font-semibold">{successRate.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${isSuccess ? 'bg-green-500' : 'bg-yellow-500'}`}
              style={{ width: `${successRate}%` }}
            />
          </div>
        </div>
      )}

      {/* Categorization Breakdown */}
      {resumo &&
        (resumo.categorizacaoCustom ||
          resumo.categorizacaoDefault ||
          resumo.categorizacaoManual) && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h4 className="font-semibold text-sm">Categorização</h4>
            <div className="space-y-1 text-sm">
              {resumo.categorizacaoCustom && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Regras Personalizadas:</span>
                  <span className="font-medium text-blue-600">{resumo.categorizacaoCustom}</span>
                </div>
              )}
              {resumo.categorizacaoDefault && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Padrões do Sistema:</span>
                  <span className="font-medium">{resumo.categorizacaoDefault}</span>
                </div>
              )}
              {resumo.categorizacaoManual && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Especificadas no JSON:</span>
                  <span className="font-medium">{resumo.categorizacaoManual}</span>
                </div>
              )}
              {resumo.categorizacaoNenhuma && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Sem Categoria:</span>
                  <span className="font-medium text-gray-500">{resumo.categorizacaoNenhuma}</span>
                </div>
              )}
            </div>
          </div>
        )}

      {/* Detailed Summary */}
      {resumo && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <h4 className="font-semibold text-sm">Detalhes da Importação</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {resumo.transacoesCreated !== undefined && (
              <div>
                <span className="text-gray-600">Transações:</span>{' '}
                <span className="font-medium">{resumo.transacoesCreated}</span>
              </div>
            )}
            {resumo.parcelasCreated && (
              <div>
                <span className="text-gray-600">Parcelas:</span>{' '}
                <span className="font-medium">{resumo.parcelasCreated}</span>
              </div>
            )}
            {resumo.cartoesCreated && (
              <div>
                <span className="text-gray-600">Cartões Criados:</span>{' '}
                <span className="font-medium">{resumo.cartoesCreated}</span>
              </div>
            )}
            {resumo.contasCreated && (
              <div>
                <span className="text-gray-600">Contas Criadas:</span>{' '}
                <span className="font-medium">{resumo.contasCreated}</span>
              </div>
            )}
            {resumo.boletosCreated && (
              <div>
                <span className="text-gray-600">Boletos Criados:</span>{' '}
                <span className="font-medium">{resumo.boletosCreated}</span>
              </div>
            )}
            {resumo.boletosUpdated && (
              <div>
                <span className="text-gray-600">Boletos Atualizados:</span>{' '}
                <span className="font-medium">{resumo.boletosUpdated}</span>
              </div>
            )}
          </div>
          {resumo.balanceMismatch && (
            <div className="mt-3 p-3 bg-yellow-50 rounded border border-yellow-200">
              <p className="text-sm text-yellow-800 font-medium">
                ⚠️ Divergência de Saldo Detectada
              </p>
              <div className="text-xs text-yellow-700 mt-1 space-y-1">
                <div>Saldo Calculado: R$ {resumo.saldoCalculado?.toFixed(2)}</div>
                <div>Saldo Esperado: R$ {resumo.saldoEsperado?.toFixed(2)}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Errors */}
      {erros && erros.length > 0 && (
        <div className="bg-red-50 rounded-lg p-4 space-y-2">
          <h4 className="font-semibold text-sm text-red-900">Erros Encontrados</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {erros.map((erro, index) => {
              const uniqueKey = `${erro.erro}-${erro.linha || ''}-${erro.campo || ''}-${index}`;
              return (
                <div key={uniqueKey} className="text-sm bg-white rounded p-2 border border-red-200">
                  <p className="font-medium text-red-800">{erro.erro}</p>
                  {(erro.linha || erro.campo || erro.valor) && (
                    <div className="text-xs text-red-600 mt-1 space-y-0.5">
                      {erro.linha && <div>Linha: {erro.linha}</div>}
                      {erro.campo && <div>Campo: {erro.campo}</div>}
                      {erro.valor && <div>Valor: {erro.valor}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button onClick={onClose} variant="outline">
          Fechar
        </Button>
        {isSuccess && onViewTransactions && (
          <Button onClick={onViewTransactions}>Ver Transações Importadas</Button>
        )}
      </div>
    </div>
  );
};
