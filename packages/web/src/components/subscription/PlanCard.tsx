import type { Plan } from '@my-billings/shared';
import { Button, Card } from '@my-billings/ui';
import { Check, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type PlanCardProps = {
  plan: Plan;
};

type PlanFeature = {
  label: string;
  value: string;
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

const getPlanFeatures = (plan: Plan): PlanFeature[] => {
  return [
    {
      label: 'Transações',
      value: formatLimit(plan.limits.maxTransactions, 'transação', 'transações'),
    },
    {
      label: 'Contas',
      value: formatLimit(plan.limits.maxAccounts, 'conta', 'contas'),
    },
    {
      label: 'Cartões',
      value: formatLimit(plan.limits.maxCreditCards, 'cartão', 'cartões'),
    },
    {
      label: 'Empréstimos',
      value: formatLimit(plan.limits.maxLoans, 'empréstimo', 'empréstimos'),
    },
    {
      label: 'Boletos',
      value: formatLimit(plan.limits.maxBoletos, 'boleto', 'boletos'),
    },
    {
      label: 'Categorias',
      value: formatLimit(plan.limits.maxCategories, 'categoria', 'categorias'),
    },
    {
      label: 'Orçamentos',
      value: formatLimit(plan.limits.maxBudgets, 'orçamento', 'orçamentos'),
    },
    {
      label: 'Metas',
      value: formatLimit(plan.limits.maxGoals, 'meta', 'metas'),
    },
    {
      label: 'Retenção de dados',
      value: `${plan.limits.dataRetentionMonths} meses de retenção`,
    },
  ];
};

const isTopTierPlan = (planKey: string): boolean => {
  return planKey === 'enterprise';
};

export function PlanCard({ plan }: PlanCardProps) {
  const navigate = useNavigate();
  const features = getPlanFeatures(plan);
  const showUpgrade = !isTopTierPlan(plan.key);

  const handleUpgrade = () => {
    navigate('/upgrade');
  };

  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>
          <CreditCard className="mr-2 h-5 w-5 inline" />
          Plano Atual
        </Card.Title>
      </Card.Header>

      <Card.Content>
        <div className="space-y-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
            <p className="text-sm text-gray-500 mt-1">Plano ativo</p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">Recursos inclusos:</p>
            <div className="space-y-2">
              {features.map((feature) => (
                <FeatureItem key={feature.label} label={feature.label} value={feature.value} />
              ))}
            </div>
          </div>

          {showUpgrade && (
            <div className="pt-4 border-t">
              <Button onClick={handleUpgrade} variant="primary" fullWidth>
                Fazer Upgrade
              </Button>
            </div>
          )}
        </div>
      </Card.Content>
    </Card.Root>
  );
}

type FeatureItemProps = {
  label: string;
  value: string;
};

function FeatureItem({ label, value }: FeatureItemProps) {
  return (
    <div className="flex items-start gap-3">
      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <span className="text-sm text-gray-700">
          <span className="font-medium">{label}:</span> {value}
        </span>
      </div>
    </div>
  );
}
