import type { ImportacaoResponse } from '@my-billings/shared/types/importacao.types';
import { useState } from 'react';
import { AppLayout } from '@/shared/components/layout';
import { CategorizationRuleList } from '../modules/import/components/CategorizationRuleList';
import { ImportTabs, type TabType } from '../modules/import/components/ImportTabs';
import { JsonImportSection } from '../modules/import/components/JsonImportSection';
import { PdfImportSection } from '../modules/import/components/PdfImportSection';
import { ImportHistoryList } from '../modules/importacao/components/ImportHistoryList';

export const ImportPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('pdf');
  const [currentImport, setCurrentImport] = useState<ImportacaoResponse | null>(null);
  const [showSummary, setShowSummary] = useState(false);

  const handleImportComplete = (result: ImportacaoResponse) => {
    setCurrentImport(result);
    setShowSummary(true);
  };

  const handleSummaryClose = () => {
    setShowSummary(false);
  };

  const renderTabContent = () => {
    if (activeTab === 'regras') {
      return <CategorizationRuleList />;
    }

    if (activeTab === 'historico') {
      return <ImportHistoryList />;
    }

    if (activeTab === 'pdf') {
      return (
        <PdfImportSection
          currentImport={currentImport}
          showSummary={showSummary}
          onImportComplete={handleImportComplete}
          onSummaryClose={handleSummaryClose}
        />
      );
    }

    return (
      <JsonImportSection
        tabType={activeTab}
        currentImport={currentImport}
        showSummary={showSummary}
        onImportComplete={handleImportComplete}
        onSummaryClose={handleSummaryClose}
      />
    );
  };

  return (
    <AppLayout>
      <div className="container px-4 py-8 mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Importação de Dados</h1>
          <p className="mt-2 text-gray-600">
            Importe faturas em PDF ou transações, extratos e boletos em formato JSON
          </p>
        </div>

        <ImportTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="space-y-8">{renderTabContent()}</div>
      </div>
    </AppLayout>
  );
};
