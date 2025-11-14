import { PageHeader } from '@my-billings/ui';
import { useState } from 'react';
import { Breadcrumbs } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { BudgetList } from '../modules/planning/components/BudgetList';
import { GoalList } from '../modules/planning/components/GoalList';
import { AppLayout } from '../shared/components/layout';

type Tab = 'budgets' | 'goals';

export const PlanejamentoPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>('budgets');
  const currentNav = useCurrentNavigation();

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader>
          <PageHeader.Breadcrumbs>
            <Breadcrumbs />
          </PageHeader.Breadcrumbs>

          <PageHeader.Content>
            <div>
              <PageHeader.Title>{currentNav?.label || 'Planejamento'}</PageHeader.Title>
              <p className="text-gray-600 mt-1 text-sm">
                Gerencie seus orçamentos e metas financeiras
              </p>
            </div>
          </PageHeader.Content>
        </PageHeader>

        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              type="button"
              onClick={() => setActiveTab('budgets')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'budgets'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Orçamentos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('goals')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'goals'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Metas
            </button>
          </nav>
        </div>

        <div>{activeTab === 'budgets' ? <BudgetList /> : <GoalList />}</div>
      </div>
    </AppLayout>
  );
};
