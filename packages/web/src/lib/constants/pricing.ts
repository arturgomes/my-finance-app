import type { BackendPlanKey } from '@my-billings/shared';

export type PlanId = 'free' | 'plus' | 'premium';

export type PricingPlan = {
  id: PlanId;
  backendKey: BackendPlanKey;
  name: string;
  description: string;
  price: number;
  priceDisplay: string;
  period: string;
  popular?: boolean;
  features: string[];
  limits: {
    transactions: number | 'unlimited';
    accounts: number | 'unlimited';
    users: number;
  };
};

export const PLAN_ID_TO_BACKEND_KEY: Record<PlanId, BackendPlanKey> = {
  free: 'free',
  plus: 'pro',
  premium: 'business',
};

export const PRICING_PLANS: Record<PlanId, PricingPlan> = {
  free: {
    id: 'free',
    backendKey: 'free',
    name: 'Gratuito',
    description: 'Perfeito para começar a organizar suas finanças',
    price: 0,
    priceDisplay: 'R$ 0',
    period: '/mês',
    features: [
      'Até 50 transações por mês',
      '2 contas bancárias',
      'Categorias básicas',
      'Relatórios mensais',
      'Suporte por email',
    ],
    limits: {
      transactions: 50,
      accounts: 2,
      users: 1,
    },
  },
  plus: {
    id: 'plus',
    backendKey: 'pro',
    name: 'Plus',
    description: 'Para quem quer controle total das finanças',
    price: 19.9,
    priceDisplay: 'R$ 19,90',
    period: '/mês',
    popular: true,
    features: [
      'Transações ilimitadas',
      'Contas ilimitadas',
      'Todas as categorias',
      'Orçamentos inteligentes',
      'Planejamento de metas',
      'Gestão de empréstimos',
      'Relatórios avançados',
      'Exportação de dados',
      'Suporte prioritário',
    ],
    limits: {
      transactions: 'unlimited',
      accounts: 'unlimited',
      users: 1,
    },
  },
  premium: {
    id: 'premium',
    backendKey: 'business',
    name: 'Premium',
    description: 'Para famílias e compartilhamento',
    price: 34.9,
    priceDisplay: 'R$ 34,90',
    period: '/mês',
    features: [
      'Tudo do plano Plus',
      'Até 5 usuários',
      'Orçamentos compartilhados',
      'Metas familiares',
      'Notificações personalizadas',
      'Assessoria financeira mensal',
      'Relatórios personalizados',
      'API de integração',
      'Suporte VIP 24/7',
    ],
    limits: {
      transactions: 'unlimited',
      accounts: 'unlimited',
      users: 5,
    },
  },
};
