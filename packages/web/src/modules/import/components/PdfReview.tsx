import type { CreditCardImportJSON } from '@my-billings/shared/types/importacao.types';
import { Dialog } from '@my-billings/ui';
import { useMemo, useState } from 'react';
import { useCartoes } from '@/hooks/useCartoes';
import type { BankType, ParsedPdfWarning } from '@/services/pdf-parser.service';
import { pdfParserService } from '@/services/pdf-parser.service';

type PdfReviewProps = {
  bankDetected: BankType;
  confidence: number;
  parsedData: CreditCardImportJSON;
  warnings?: ParsedPdfWarning[];
  metadata: {
    processingTimeMs: number;
    pageCount: number;
    transactionCount: number;
  };
  onImport: (data: CreditCardImportJSON, selectedCardId?: string) => void;
  onDownloadJson: (data: CreditCardImportJSON) => void;
  onCancel: () => void;
};

export const PdfReview = ({
  bankDetected,
  confidence,
  parsedData,
  warnings = [],
  metadata,
  onImport,
  onDownloadJson,
  onCancel,
}: PdfReviewProps) => {
  const { data: cartoes, isLoading: isLoadingCartoes, error: cartoesError } = useCartoes(true);

  // Auto-match card based on parsed data
  const autoMatchedCard = useMemo(() => {
    if (!cartoes || parsedData.cartao.ultimosDigitos === '0000') {
      return null;
    }

    return cartoes.find(
      (c) =>
        c.ultimosDigitos === parsedData.cartao.ultimosDigitos &&
        c.bandeira === parsedData.cartao.bandeira
    );
  }, [cartoes, parsedData.cartao.ultimosDigitos, parsedData.cartao.bandeira]);

  // Derive initial data based on auto-match
  const initialData = useMemo(() => {
    if (!autoMatchedCard) {
      return parsedData;
    }

    return {
      ...parsedData,
      cartao: {
        ...parsedData.cartao,
        bandeira: autoMatchedCard.bandeira,
        ultimosDigitos: autoMatchedCard.ultimosDigitos,
        limite: autoMatchedCard.limite || parsedData.cartao.limite,
        nome: autoMatchedCard.nome,
        diaVencimento: autoMatchedCard.diaVencimento || parsedData.cartao.diaVencimento,
        diaFechamento: autoMatchedCard.diaFechamento || parsedData.cartao.diaFechamento,
      },
    };
  }, [autoMatchedCard, parsedData]);

  const [editedData, setEditedData] = useState(initialData);
  const [activeSection, setActiveSection] = useState<'card' | 'transactions' | 'json'>('card');
  const [selectedCardId, setSelectedCardId] = useState<string | undefined>(autoMatchedCard?._id);
  const [isImporting, setIsImporting] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);

  // Update form data when a card is selected manually
  const handleCardSelection = (cardId: string | undefined) => {
    setSelectedCardId(cardId);

    if (cardId && cartoes) {
      const card = cartoes.find((c) => c._id === cardId);
      if (card) {
        setEditedData({
          ...editedData,
          cartao: {
            ...editedData.cartao,
            bandeira: card.bandeira,
            ultimosDigitos: card.ultimosDigitos,
            limite: card.limite || editedData.cartao.limite,
            nome: card.nome,
            diaVencimento: card.diaVencimento || editedData.cartao.diaVencimento,
            diaFechamento: card.diaFechamento || editedData.cartao.diaFechamento,
          },
        });
      }
    } else {
      // Reset to parsed data when deselecting
      setEditedData(parsedData);
    }
  };

  const getConfidenceColor = (conf: number): string => {
    if (conf >= 0.9) {
      return 'text-green-600';
    }
    if (conf >= 0.7) {
      return 'text-yellow-600';
    }
    return 'text-red-600';
  };

  const getConfidenceLabel = (conf: number): string => {
    if (conf >= 0.9) {
      return 'Alta';
    }
    if (conf >= 0.7) {
      return 'Média';
    }
    return 'Baixa';
  };

  const confidenceColor = getConfidenceColor(confidence);
  const confidenceLabel = getConfidenceLabel(confidence);

  // Check for future dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const hasFutureDates = editedData.transacoes.some((t) => {
    const transactionDate = new Date(t.data);
    return transactionDate > today;
  });

  // Check if card selection is required (when card number is placeholder "0000")
  const cardNumberNotFound = editedData.cartao.ultimosDigitos === '0000';
  const requiresCardSelection = cardNumberNotFound && !selectedCardId;

  const handleDownload = () => {
    onDownloadJson(editedData);
  };

  const handleImport = async () => {
    setIsImporting(true);
    setShowImportDialog(true);

    try {
      await onImport(editedData, selectedCardId);
      // Dialog will close automatically after a short delay
      setTimeout(() => {
        setShowImportDialog(false);
        setIsImporting(false);
      }, 1500);
    } catch {
      setIsImporting(false);
      setShowImportDialog(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Metadata */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Dados Extraídos</h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-500"
            aria-label="Cancelar"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Banco Detectado</p>
            <p className="text-sm font-medium text-gray-900">
              {pdfParserService.getBankDisplayName(bankDetected)}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Confiança</p>
            <p className={`text-sm font-medium ${confidenceColor}`}>
              {(confidence * 100).toFixed(0)}% - {confidenceLabel}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Transações</p>
            <p className="text-sm font-medium text-gray-900">{metadata.transactionCount}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Páginas</p>
            <p className="text-sm font-medium text-gray-900">{metadata.pageCount}</p>
          </div>
        </div>

        {/* Warnings */}
        {warnings.length > 0 && (
          <div className="mt-4 rounded-md bg-yellow-50 p-4 border border-yellow-200">
            <div className="flex">
              <svg
                className="h-5 w-5 text-yellow-400"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  {warnings.length} campo{warnings.length > 1 ? 's' : ''} precisa
                  {warnings.length === 1 ? '' : 'm'} de revisão
                </h3>
                <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside space-y-1">
                  {warnings.map((warning, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: Warnings array is static during render
                    <li key={index}>
                      <span className="font-medium">{warning.field}:</span> {warning.message}
                      {warning.suggestion && (
                        <span className="text-yellow-600 italic"> ({warning.suggestion})</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Card Selection Required Warning */}
        {requiresCardSelection && (
          <div className="mt-4 rounded-md bg-orange-50 p-4 border border-orange-200">
            <div className="flex">
              <svg
                className="h-5 w-5 text-orange-400"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-orange-800">
                  Seleção de cartão obrigatória
                </h3>
                <p className="mt-2 text-sm text-orange-700">
                  O número do cartão não foi encontrado no PDF. Por favor, selecione um cartão
                  existente na aba "Informações do Cartão" antes de importar.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Future Dates Warning */}
        {hasFutureDates && (
          <div className="mt-4 rounded-md bg-red-50 p-4 border border-red-200">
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
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Datas futuras detectadas</h3>
                <p className="mt-2 text-sm text-red-700">
                  Algumas transações têm datas futuras e serão rejeitadas na importação. Por favor,
                  baixe o JSON, edite as datas manualmente e importe novamente, ou aguarde até que
                  as datas não sejam mais futuras.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {[
              { id: 'card', label: 'Informações do Cartão' },
              { id: 'transactions', label: 'Transações' },
              { id: 'json', label: 'JSON Completo' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id as typeof activeSection)}
                className={`
                  flex-1 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${
                    activeSection === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Card Info Tab */}
          {activeSection === 'card' && (
            <div className="space-y-4">
              {/* Card Selector */}
              <div
                className={`rounded-lg p-4 border ${
                  requiresCardSelection
                    ? 'bg-orange-50 border-orange-300 ring-2 ring-orange-200'
                    : autoMatchedCard
                      ? 'bg-green-50 border-green-300'
                      : 'bg-blue-50 border-blue-200'
                }`}
              >
                <h3
                  className={`text-sm font-medium mb-2 ${
                    requiresCardSelection
                      ? 'text-orange-900'
                      : autoMatchedCard
                        ? 'text-green-900'
                        : 'text-blue-900'
                  }`}
                >
                  {autoMatchedCard
                    ? '✓ Cartão detectado automaticamente'
                    : 'Importar para cartão existente'}{' '}
                  {requiresCardSelection ? '(obrigatório)' : autoMatchedCard ? '' : '(opcional)'}
                </h3>
                <p
                  className={`text-xs mb-3 ${
                    requiresCardSelection
                      ? 'text-orange-700'
                      : autoMatchedCard
                        ? 'text-green-700'
                        : 'text-blue-700'
                  }`}
                >
                  {requiresCardSelection
                    ? 'O número do cartão não foi encontrado. Selecione um cartão para continuar.'
                    : autoMatchedCard
                      ? `O cartão "${autoMatchedCard.nome}" foi encontrado com base nos últimos dígitos (${autoMatchedCard.ultimosDigitos}) e bandeira. Você pode alterar a seleção se necessário.`
                      : 'Se a fatura não contém o número do cartão, selecione um cartão existente para importar as transações.'}
                </p>
                {isLoadingCartoes ? (
                  <div className="text-sm text-blue-800">Carregando cartões...</div>
                ) : cartoesError ? (
                  <div className="text-sm text-red-800">
                    Erro ao carregar cartões. A seleção manual não estará disponível.
                  </div>
                ) : (
                  <select
                    value={selectedCardId || ''}
                    onChange={(e) => handleCardSelection(e.target.value || undefined)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border bg-white"
                  >
                    <option value="">Criar novo cartão (baseado nos dados extraídos)</option>
                    {cartoes?.map((cartao) => (
                      <option key={cartao._id} value={cartao._id}>
                        {cartao.nome} - {cartao.bandeira.toUpperCase()} •••• {cartao.ultimosDigitos}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="card-brand"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Bandeira
                  </label>
                  {/* biome-ignore lint/correctness/useUniqueElementIds: Component is rendered once per page */}
                  <select
                    id="card-brand"
                    value={editedData.cartao.bandeira}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        cartao: { ...editedData.cartao, bandeira: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-600 bg-white"
                    disabled={!!selectedCardId}
                  >
                    <option value="visa">Visa</option>
                    <option value="mastercard">Mastercard</option>
                    <option value="elo">Elo</option>
                    <option value="amex">American Express</option>
                    <option value="hipercard">Hipercard</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="card-digits"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Últimos Dígitos
                  </label>
                  {/* biome-ignore lint/correctness/useUniqueElementIds: Component is rendered once per page */}
                  <input
                    id="card-digits"
                    type="text"
                    value={editedData.cartao.ultimosDigitos}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        cartao: { ...editedData.cartao, ultimosDigitos: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-600"
                    disabled={!!selectedCardId}
                  />
                </div>
                <div>
                  <label
                    htmlFor="card-limit"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Limite (R$)
                  </label>
                  {/* biome-ignore lint/correctness/useUniqueElementIds: Component is rendered once per page */}
                  <input
                    id="card-limit"
                    type="number"
                    step="0.01"
                    value={editedData.cartao.limite}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        cartao: { ...editedData.cartao, limite: parseFloat(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-600"
                    disabled={!!selectedCardId}
                  />
                </div>
                <div>
                  <label
                    htmlFor="card-name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Nome do Cartão
                  </label>
                  {/* biome-ignore lint/correctness/useUniqueElementIds: Component is rendered once per page */}
                  <input
                    id="card-name"
                    type="text"
                    value={editedData.cartao.nome}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        cartao: { ...editedData.cartao, nome: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-600"
                    disabled={!!selectedCardId}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeSection === 'transactions' && (
            <div className="space-y-3">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Data
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Descrição
                      </th>
                      <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Valor
                      </th>
                      <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Parcelas
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {editedData.transacoes.map((transaction, index) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: Transactions have no unique ID and order is stable
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-3 py-3 text-sm text-gray-900 whitespace-nowrap">
                          {transaction.data}
                        </td>
                        <td className="px-3 py-3 text-sm text-gray-900">{transaction.descricao}</td>
                        <td className="px-3 py-3 text-sm text-gray-900 text-right whitespace-nowrap">
                          R$ {transaction.valor.toFixed(2)}
                        </td>
                        <td className="px-3 py-3 text-sm text-gray-500 text-center whitespace-nowrap">
                          {transaction.parcelada
                            ? `${transaction.parcelaAtual}/${transaction.numeroParcelas}`
                            : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-sm text-gray-500 text-right">
                Total: {editedData.transacoes.length} transações
              </div>
            </div>
          )}

          {/* JSON Tab */}
          {activeSection === 'json' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <pre className="text-xs overflow-x-auto">{JSON.stringify(editedData, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Baixar JSON
        </button>
        <button
          type="button"
          onClick={handleImport}
          disabled={hasFutureDates || requiresCardSelection || isImporting}
          className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          title={
            hasFutureDates
              ? 'Não é possível importar com datas futuras'
              : requiresCardSelection
                ? 'Selecione um cartão antes de importar'
                : ''
          }
        >
          {isImporting && (
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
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
          )}
          {isImporting ? 'Importando...' : 'Importar Dados'}
        </button>
      </div>

      {/* Import Progress Dialog */}
      <Dialog.Root
        open={showImportDialog}
        onOpenChange={(details) => !isImporting && setShowImportDialog(details.open)}
      >
        <Dialog.Backdrop className="fixed inset-0 bg-black/50 z-40" />
        <Dialog.Positioner className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Content className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <div className="relative">
                  <svg
                    className="animate-spin h-16 w-16 text-blue-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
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
                </div>
              </div>
              <div className="text-center">
                <Dialog.Title className="text-lg font-semibold text-gray-900 mb-2">
                  Importando Transações
                </Dialog.Title>
                <Dialog.Description className="text-sm text-gray-600">
                  Processando {metadata.transactionCount} transações...
                  <br />
                  Por favor, aguarde.
                </Dialog.Description>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </div>
  );
};
