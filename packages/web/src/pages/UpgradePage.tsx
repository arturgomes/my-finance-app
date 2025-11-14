import { Button, PageHeader } from '@my-billings/ui';
import { AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../components/navigation';
import { PricingCard } from '../components/subscription/PricingCard';
import { useNavigation } from '../core/navigation';
import { api } from '../services/api';
import { AppLayout } from '../shared/components/layout';
import { calculateSavings } from '../utils/pricing';

type BillingCycle = 'monthly' | 'yearly';

type Plan = {
  _id: string;
  key: string;
  name: string;
  description: string;
  price: {
    monthly: number;
    yearly: number;
    currency: 'BRL';
  };
  limits: {
    maxTransactions: number;
    maxAccounts: number;
    maxCreditCards: number;
    maxLoans: number;
    maxBoletos: number;
    maxCategories: number;
    maxBudgets: number;
    maxGoals: number;
    dataRetentionMonths: number;
  };
  features: string[];
  displayOrder: number;
};

type PlansResponse = {
  success: boolean;
  data: Plan[];
};

type UpgradeResponse = {
  success: boolean;
  message: string;
};

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: Component has early returns for loading/error states
export function UpgradePage() {
  const navigate = useNavigate();
  const { plan: currentPlan, isLoading: isLoadingNav, refetch } = useNavigation();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await api.get<PlansResponse>('/plans');

      if (!response.data.success) {
        throw new Error('Failed to fetch plans');
      }

      const sortedPlans = response.data.data.sort((a, b) => a.displayOrder - b.displayOrder);
      setPlans(sortedPlans);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar planos';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const handleUpgrade = async (planKey: string) => {
    if (!currentPlan) {
      return;
    }

    setError(null);
    setIsUpgrading(true);

    try {
      const response = await api.post<UpgradeResponse>('/subscriptions/upgrade', {
        planKey,
        billingCycle,
      });

      if (!response.data.success) {
        throw new Error('Failed to upgrade plan');
      }

      await refetch();
      navigate('/settings');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar plano';
      setError(errorMessage);
    } finally {
      setIsUpgrading(false);
    }
  };

  if (isLoadingNav || isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
            <p className="mt-4 text-sm text-gray-600">Carregando planos...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error && plans.length === 0) {
    return (
      <AppLayout>
        <div className="py-12">
          <div className="max-w-md mx-auto text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar planos</h3>
            <p className="text-sm text-gray-600 mb-6">{error}</p>
            <Button onClick={fetchPlans}>Tentar Novamente</Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!currentPlan) {
    return (
      <AppLayout>
        <div className="py-12">
          <div className="max-w-md mx-auto text-center">
            <p className="text-sm text-gray-600">Plano atual não encontrado.</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const savings = calculateSavings(plans[1]?.price.monthly || 0, plans[1]?.price.yearly || 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader>
          <Breadcrumbs />

          <PageHeader.Content>
            <div>
              <PageHeader.Title>Escolha seu Plano</PageHeader.Title>
              <p className="text-gray-600 mt-1 text-sm">
                Selecione o plano ideal para suas necessidades
              </p>
            </div>
          </PageHeader.Content>
        </PageHeader>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-4 bg-gray-50 rounded-lg p-4">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Mensal
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${
              billingCycle === 'yearly'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Anual
          </button>
          {billingCycle === 'yearly' && savings > 0 && (
            <span className="text-sm text-green-600 font-medium">💰 Economize {savings}%</span>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <PricingCard
              key={plan.key}
              plan={plan}
              billingCycle={billingCycle}
              currentPlanKey={currentPlan.key}
              isRecommended={plan.key === 'pro'}
              onUpgrade={handleUpgrade}
            />
          ))}
        </div>

        {isUpgrading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" />
              <p className="text-sm text-gray-600">Atualizando seu plano...</p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
