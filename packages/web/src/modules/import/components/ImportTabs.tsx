export type TabType = 'pdf' | 'cartao' | 'extrato' | 'boleto' | 'regras' | 'historico';

const TABS = [
  { id: 'pdf' as TabType, label: 'PDF (Fatura)' },
  { id: 'cartao' as TabType, label: 'Cartão de Crédito (JSON)' },
  { id: 'extrato' as TabType, label: 'Extrato Bancário (JSON)' },
  { id: 'boleto' as TabType, label: 'Boletos (JSON)' },
  { id: 'regras' as TabType, label: 'Regras de Categorização' },
  { id: 'historico' as TabType, label: 'Histórico' },
];

interface ImportTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const ImportTabs = ({ activeTab, onTabChange }: ImportTabsProps) => {
  return (
    <div className="mb-6 border-b border-gray-200">
      <nav className="flex -mb-px space-x-8">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`
              whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
              ${
                activeTab === tab.id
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
  );
};
