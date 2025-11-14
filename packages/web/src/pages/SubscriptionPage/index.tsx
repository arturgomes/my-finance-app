import { Check, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../core/auth/useAuth';
import { type PlanId, PRICING_PLANS } from '../../lib/constants/pricing';
import { upgradeSubscription } from '../../services/subscription.service';

export function SubscriptionPage() {
  const [searchParams] = useSearchParams();
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  // Pre-select plan from URL if available
  useEffect(() => {
    const planParam = searchParams.get('plan') as PlanId | null;
    if (planParam && planParam in PRICING_PLANS) {
      setSelectedPlan(planParam);
    }
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  // Redirect unauthenticated users to register with plan selection
  if (!isAuthenticated) {
    const planParam = searchParams.get('plan');
    const registerUrl = planParam ? `/register?plan=${planParam}` : '/register';
    return <Navigate to={registerUrl} replace />;
  }

  const handleSelectPlan = (planId: PlanId) => {
    setSelectedPlan(planId);
  };

  const handleConfirm = async () => {
    if (!selectedPlan || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const backendKey = PRICING_PLANS[selectedPlan].backendKey;
      await upgradeSubscription(backendKey, 'monthly');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao ativar plano. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Escolha seu plano</h1>
          <p className="text-lg text-gray-600">
            Selecione o plano ideal para suas necessidades. Você pode mudar a qualquer momento.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {Object.values(PRICING_PLANS).map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              selected={selectedPlan === plan.id}
              onSelect={() => handleSelectPlan(plan.id)}
            />
          ))}
        </div>

        {selectedPlan && (
          <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Resumo da assinatura</h2>

            <div className="border-t border-b border-gray-200 py-6 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Plano selecionado:</span>
                <span className="text-lg font-semibold text-gray-900">
                  {PRICING_PLANS[selectedPlan].name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Valor mensal:</span>
                <span className="text-2xl font-bold text-blue-600">
                  {PRICING_PLANS[selectedPlan].priceDisplay}
                  <span className="text-sm text-gray-600">/mês</span>
                </span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>Método de pagamento:</strong> Você poderá adicionar seu método de pagamento
                após confirmar o plano. Por enquanto, o plano será ativado gratuitamente por 14
                dias.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white font-semibold py-4 px-6 rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Ativando plano...' : 'Confirmar e Começar Trial de 14 dias'}
            </button>

            <p className="text-center text-sm text-gray-500 mt-4">
              Sem cobrança nos primeiros 14 dias. Cancele a qualquer momento.
            </p>
          </div>
        )}

        {!selectedPlan && (
          <div className="text-center">
            <p className="text-gray-500">👆 Selecione um plano acima para continuar</p>
          </div>
        )}
      </div>
    </div>
  );
}

type PlanCardProps = {
  plan: (typeof PRICING_PLANS)[PlanId];
  selected: boolean;
  onSelect: () => void;
};

function PlanCard({ plan, selected, onSelect }: PlanCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative bg-white rounded-2xl border-2 transition-all text-left p-8 ${
        selected
          ? 'border-blue-600 shadow-xl ring-4 ring-blue-100'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
      } ${plan.popular ? 'scale-105' : ''}`}
    >
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg">
            <Star className="h-4 w-4 fill-current" />
            Mais Popular
          </div>
        </div>
      )}

      {selected && (
        <div className="absolute top-4 right-4">
          <div className="bg-blue-600 text-white rounded-full p-1">
            <Check className="h-5 w-5" />
          </div>
        </div>
      )}

      <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
      <p className="text-gray-600 text-sm mb-6">{plan.description}</p>

      <div className="mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-5xl font-bold text-gray-900">{plan.priceDisplay}</span>
          <span className="text-gray-600">{plan.period}</span>
        </div>
      </div>

      <div className="space-y-3">
        {plan.features.map((feature) => (
          <div key={feature} className="flex items-start gap-3">
            <Check className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <span className="text-gray-700 text-sm">{feature}</span>
          </div>
        ))}
      </div>
    </button>
  );
}
