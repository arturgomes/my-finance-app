import type { PlanKey } from '@my-billings/shared';
import { Button, Card } from '@my-billings/ui';
import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type UpgradePromptProps = {
  requiredPlan: PlanKey;
};

const PLAN_LABELS: Record<PlanKey, string> = {
  free: 'Gratuito',
  pro: 'Pro',
  business: 'Business',
  enterprise: 'Enterprise',
};

export function UpgradePrompt({ requiredPlan }: UpgradePromptProps) {
  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    navigate('/upgrade');
  };

  return (
    <Card.Root>
      <Card.Content className="text-center py-12">
        <Lock className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Recurso Premium</h3>
        <p className="text-gray-600 mb-4">
          Este recurso está disponível apenas no plano {PLAN_LABELS[requiredPlan]}.
        </p>
        <Button onClick={handleUpgradeClick} variant="primary">
          Fazer Upgrade
        </Button>
      </Card.Content>
    </Card.Root>
  );
}
