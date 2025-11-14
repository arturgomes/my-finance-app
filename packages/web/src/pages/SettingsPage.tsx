import { Card, PageHeader } from '@my-billings/ui';
import { useState } from 'react';
import { Breadcrumbs } from '../components/navigation';
import { PlanCard } from '../components/subscription/PlanCard';
import { UsageProgressBar } from '../components/subscription/UsageProgressBar';
import { useCurrentNavigation, useNavigation } from '../core/navigation';
import { AppLayout } from '../shared/components/layout';

type Tab = 'profile' | 'security' | 'subscription';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const currentNav = useCurrentNavigation();

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader>
          <Breadcrumbs />

          <PageHeader.Content>
            <div>
              <PageHeader.Title>{currentNav?.label || 'Configurações'}</PageHeader.Title>
              <p className="text-gray-600 mt-1 text-sm">Gerencie suas informações e preferências</p>
            </div>
          </PageHeader.Content>
        </PageHeader>

        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')}>
              Perfil
            </TabButton>
            <TabButton active={activeTab === 'security'} onClick={() => setActiveTab('security')}>
              Segurança
            </TabButton>
            <TabButton
              active={activeTab === 'subscription'}
              onClick={() => setActiveTab('subscription')}
            >
              Assinatura
            </TabButton>
          </nav>
        </div>

        <Card.Root>
          <Card.Content className="py-6">
            {activeTab === 'profile' && <ProfileTab />}
            {activeTab === 'security' && <SecurityTab />}
            {activeTab === 'subscription' && <SubscriptionTab />}
          </Card.Content>
        </Card.Root>
      </div>
    </AppLayout>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
        active
          ? 'border-blue-500 text-blue-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      {children}
    </button>
  );
}

function ProfileTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Informações do Perfil</h3>
      <p className="text-sm text-gray-600">
        Atualize suas informações pessoais (em desenvolvimento)
      </p>
    </div>
  );
}

function SecurityTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Segurança</h3>
      <p className="text-sm text-gray-600">
        Gerencie sua senha e configurações de segurança (em desenvolvimento)
      </p>
    </div>
  );
}

function SubscriptionTab() {
  const { plan, usage, isLoading } = useNavigation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-sm text-gray-600">Carregando assinatura...</p>
        </div>
      </div>
    );
  }

  if (!plan || !usage) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Assinatura não encontrada</h3>
        <p className="text-sm text-gray-600">
          Não foi possível carregar suas informações de assinatura.
        </p>
      </div>
    );
  }

  const usageItems: Array<{
    key: keyof typeof usage;
    label: string;
    limitKey: keyof typeof plan.limits;
  }> = [
    { key: 'transactions', label: 'Transações', limitKey: 'maxTransactions' },
    { key: 'accounts', label: 'Contas', limitKey: 'maxAccounts' },
    { key: 'creditCards', label: 'Cartões de Crédito', limitKey: 'maxCreditCards' },
    { key: 'loans', label: 'Empréstimos', limitKey: 'maxLoans' },
    { key: 'boletos', label: 'Boletos', limitKey: 'maxBoletos' },
    { key: 'categories', label: 'Categorias', limitKey: 'maxCategories' },
    { key: 'budgets', label: 'Orçamentos', limitKey: 'maxBudgets' },
    { key: 'goals', label: 'Metas', limitKey: 'maxGoals' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <PlanCard plan={plan} />

        <Card.Root>
          <Card.Header>
            <Card.Title>Uso do Plano</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="space-y-6">
              {usageItems.map(({ key, label, limitKey }) => (
                <UsageProgressBar
                  key={key}
                  label={label}
                  current={usage[key]}
                  limit={plan.limits[limitKey]}
                />
              ))}
            </div>
          </Card.Content>
        </Card.Root>
      </div>
    </div>
  );
}
