import { screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PlanCard } from './PlanCard';

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

const MOCK_PLAN = {
  key: 'pro',
  name: 'Pro',
  limits: {
    maxTransactions: 1000,
    maxAccounts: 10,
    maxCreditCards: 5,
    maxLoans: 10,
    maxBoletos: 100,
    maxCategories: 50,
    maxBudgets: 10,
    maxGoals: 10,
    dataRetentionMonths: 24,
  },
  usage: {
    transactions: 500,
    accounts: 5,
    creditCards: 2,
    loans: 3,
    boletos: 20,
    categories: 15,
    budgets: 5,
    goals: 3,
  },
};

const MOCK_FREE_PLAN = {
  key: 'free',
  name: 'Gratuito',
  limits: {
    maxTransactions: 50,
    maxAccounts: 1,
    maxCreditCards: 1,
    maxLoans: 0,
    maxBoletos: 10,
    maxCategories: 10,
    maxBudgets: 1,
    maxGoals: 1,
    dataRetentionMonths: 3,
  },
  usage: {
    transactions: 10,
    accounts: 1,
    creditCards: 0,
    loans: 0,
    boletos: 2,
    categories: 5,
    budgets: 1,
    goals: 0,
  },
};

describe('PlanCard', () => {
  it('renders plan name', () => {
    renderWithRouter(<PlanCard plan={MOCK_PLAN} />);

    expect(screen.getByText('Pro')).toBeInTheDocument();
  });

  it('displays plan limits', () => {
    renderWithRouter(<PlanCard plan={MOCK_PLAN} />);

    expect(screen.getByText(/1000 transações/i)).toBeInTheDocument();
    expect(screen.getByText(/10 contas/i)).toBeInTheDocument();
  });

  it('shows upgrade button for non-enterprise plans', () => {
    renderWithRouter(<PlanCard plan={MOCK_PLAN} />);

    const upgradeButton = screen.getByRole('button', { name: /fazer upgrade/i });
    expect(upgradeButton).toBeInTheDocument();
  });

  it('does not show upgrade button for enterprise plan', () => {
    const enterprisePlan = { ...MOCK_PLAN, key: 'enterprise', name: 'Enterprise' };
    renderWithRouter(<PlanCard plan={enterprisePlan} />);

    const upgradeButton = screen.queryByRole('button', { name: /fazer upgrade/i });
    expect(upgradeButton).not.toBeInTheDocument();
  });

  it('displays data retention period', () => {
    renderWithRouter(<PlanCard plan={MOCK_PLAN} />);

    expect(screen.getByText(/24 meses de retenção/i)).toBeInTheDocument();
  });

  it('renders free plan correctly', () => {
    renderWithRouter(<PlanCard plan={MOCK_FREE_PLAN} />);

    expect(screen.getByText('Gratuito')).toBeInTheDocument();
    expect(screen.getByText(/50 transações/i)).toBeInTheDocument();
  });

  it('formats unlimited limits (-1) correctly', () => {
    const unlimitedPlan = {
      ...MOCK_PLAN,
      limits: { ...MOCK_PLAN.limits, maxTransactions: -1 },
    };
    renderWithRouter(<PlanCard plan={unlimitedPlan} />);

    expect(screen.getByText(/transações ilimitadas/i)).toBeInTheDocument();
  });
});
