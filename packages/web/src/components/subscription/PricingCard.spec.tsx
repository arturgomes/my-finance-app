import { screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PricingCard } from './PricingCard';

const mockPlan = {
  key: 'pro',
  name: 'Plano Pro',
  description: 'Para quem busca controle completo',
  price: {
    monthly: 2990,
    yearly: 29900,
    currency: 'BRL' as const,
  },
  limits: {
    maxTransactions: 500,
    maxAccounts: 10,
    maxCreditCards: 5,
    maxLoans: 10,
    maxBoletos: 50,
    maxCategories: 50,
    maxBudgets: 20,
    maxGoals: 20,
    dataRetentionMonths: 24,
  },
  features: [
    'dashboard',
    'transactions',
    'accounts',
    'credit_cards',
    'loans',
    'boletos',
    'reports',
  ],
};

describe('PricingCard', () => {
  it('renders plan name and description', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText('Plano Pro')).toBeInTheDocument();
    expect(screen.getByText('Para quem busca controle completo')).toBeInTheDocument();
  });

  it('formats monthly price correctly', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText(/R\$\s*29,90/)).toBeInTheDocument();
    expect(screen.getByText(/por mês/i)).toBeInTheDocument();
  });

  it('formats yearly price correctly', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="yearly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText(/R\$\s*299,00/)).toBeInTheDocument();
    expect(screen.getByText(/por ano/i)).toBeInTheDocument();
  });

  it('displays feature count', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText(/500 transações/i)).toBeInTheDocument();
    expect(screen.getByText(/10 contas/i)).toBeInTheDocument();
    expect(screen.getByText(/5 cartões/i)).toBeInTheDocument();
  });

  it('shows "Plano Atual" badge for current plan', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="pro"
        onUpgrade={vi.fn()}
      />
    );

    const badges = screen.getAllByText('Plano Atual');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('shows "Recomendado" badge when flagged', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        isRecommended={true}
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText('Recomendado')).toBeInTheDocument();
  });

  it('disables button for current plan', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="pro"
        onUpgrade={vi.fn()}
      />
    );

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Plano Atual');
  });

  it('hides button for lower-tier plans', () => {
    render(
      <PricingCard
        plan={{ ...mockPlan, key: 'free' }}
        billingCycle="monthly"
        currentPlanKey="pro"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('enables upgrade button for higher plans', () => {
    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: /fazer upgrade/i });
    expect(button).toBeEnabled();
  });

  it('calls onUpgrade with correct planKey', async () => {
    const onUpgrade = vi.fn();
    const user = userEvent.setup();

    render(
      <PricingCard
        plan={mockPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={onUpgrade}
      />
    );

    const button = screen.getByRole('button', { name: /fazer upgrade/i });
    await user.click(button);

    expect(onUpgrade).toHaveBeenCalledWith('pro');
  });

  it('handles free plan with zero price', () => {
    const freePlan = {
      ...mockPlan,
      key: 'free',
      name: 'Plano Gratuito',
      price: { monthly: 0, yearly: 0, currency: 'BRL' as const },
    };

    render(
      <PricingCard
        plan={freePlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText(/R\$\s*0,00/)).toBeInTheDocument();
  });

  it('handles unlimited limits (-1)', () => {
    const unlimitedPlan = {
      ...mockPlan,
      key: 'business',
      limits: {
        ...mockPlan.limits,
        maxTransactions: -1,
        maxAccounts: -1,
      },
    };

    render(
      <PricingCard
        plan={unlimitedPlan}
        billingCycle="monthly"
        currentPlanKey="free"
        onUpgrade={vi.fn()}
      />
    );

    expect(screen.getByText(/transações ilimitadas/i)).toBeInTheDocument();
    expect(screen.getByText(/contas ilimitadas/i)).toBeInTheDocument();
  });
});
