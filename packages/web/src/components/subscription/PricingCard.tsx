import { Button, Card } from '@my-billings/ui';
import { Check, Zap } from 'lucide-react';
import { canUpgradeTo, formatPrice } from '../../utils/pricing';

type PricingCardProps = {
  plan: {
    key: string;
    name: string;
    description: string;
    price: { monthly: number; yearly: number; currency: 'BRL' };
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
  };
  billingCycle: 'monthly' | 'yearly';
  currentPlanKey: string;
  isRecommended?: boolean;
  onUpgrade: (planKey: string) => void;
};

const formatLimit = (value: number, singular: string, plural: string): string => {
  if (value === -1) {
    return `${plural} ilimitadas`;
  }

  if (value === 0) {
    return `Sem ${plural}`;
  }

  if (value === 1) {
    return `${value} ${singular}`;
  }

  return `${value} ${plural}`;
};

const getPlanFeatures = (limits: PricingCardProps['plan']['limits']): Array<{ label: string }> => {
  return [
    { label: formatLimit(limits.maxTransactions, 'transação', 'transações') },
    { label: formatLimit(limits.maxAccounts, 'conta', 'contas') },
    { label: formatLimit(limits.maxCreditCards, 'cartão', 'cartões') },
    { label: formatLimit(limits.maxLoans, 'empréstimo', 'empréstimos') },
    { label: formatLimit(limits.maxBoletos, 'boleto', 'boletos') },
    { label: formatLimit(limits.maxCategories, 'categoria', 'categorias') },
    { label: formatLimit(limits.maxBudgets, 'orçamento', 'orçamentos') },
    { label: formatLimit(limits.maxGoals, 'meta', 'metas') },
  ];
};

export function PricingCard({
  plan,
  billingCycle,
  currentPlanKey,
  isRecommended = false,
  onUpgrade,
}: PricingCardProps) {
  const features = getPlanFeatures(plan.limits);
  const price = billingCycle === 'monthly' ? plan.price.monthly : plan.price.yearly;
  const pricePeriod = billingCycle === 'monthly' ? 'por mês' : 'por ano';
  const isCurrentPlan = plan.key === currentPlanKey;
  const canUpgrade = canUpgradeTo(currentPlanKey, plan.key);

  const handleUpgrade = () => {
    onUpgrade(plan.key);
  };

  return (
    <Card.Root
      className={isRecommended ? 'border-2 border-blue-500 shadow-lg relative' : 'relative'}
    >
      {isRecommended && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <div className="bg-blue-500 text-white px-4 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
            <Zap className="h-3 w-3" />
            Recomendado
          </div>
        </div>
      )}

      {isCurrentPlan && !isRecommended && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <div className="bg-green-500 text-white px-4 py-1 rounded-full text-xs font-semibold">
            Plano Atual
          </div>
        </div>
      )}

      <Card.Header className="text-center pt-6">
        <Card.Title className="text-2xl">{plan.name}</Card.Title>
        <p className="text-sm text-gray-500 mt-2">{plan.description}</p>
      </Card.Header>

      <Card.Content>
        <div className="space-y-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900">{formatPrice(price)}</div>
            <div className="text-sm text-gray-500 mt-1">{pricePeriod}</div>
          </div>

          <div className="space-y-3">
            {features.map((feature) => (
              <div key={feature.label} className="flex items-start gap-3">
                <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">{feature.label}</span>
              </div>
            ))}
          </div>

          {isCurrentPlan && (
            <Button variant="outline" fullWidth disabled>
              Plano Atual
            </Button>
          )}

          {!isCurrentPlan && canUpgrade && (
            <Button variant="primary" fullWidth onClick={handleUpgrade}>
              Fazer Upgrade
            </Button>
          )}
        </div>
      </Card.Content>
    </Card.Root>
  );
}
