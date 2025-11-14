// BudgetCard Storybook Stories

import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { BudgetCard } from './BudgetCard';
import type { Budget } from './BudgetCard.types';

const MOCK_BUDGET_NO_LIMITE: Budget = {
  id: '1',
  categoria: 'Alimentação',
  limite: 1000,
  gasto: 500,
  periodo: 'Janeiro 2025',
  icon: '🍔',
  transacoes: 15,
};

const MOCK_BUDGET_PROXIMO_LIMITE: Budget = {
  id: '2',
  categoria: 'Transporte',
  limite: 500,
  gasto: 450,
  periodo: 'Janeiro 2025',
  icon: '🚗',
  transacoes: 8,
};

const MOCK_BUDGET_ESTOURADO: Budget = {
  id: '3',
  categoria: 'Lazer',
  limite: 300,
  gasto: 400,
  periodo: 'Janeiro 2025',
  icon: '🎮',
  transacoes: 12,
};

const MOCK_BUDGET_NO_ICON: Budget = {
  id: '4',
  categoria: 'Educação',
  limite: 800,
  gasto: 200,
  periodo: 'Janeiro 2025',
  transacoes: 3,
};

const meta: Meta<typeof BudgetCard.Root> = {
  title: 'Domain/BudgetCard',
  component: BudgetCard.Root,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    budget: {
      description: 'Budget object with all budget data',
    },
  },
};

export default meta;
type Story = StoryObj<typeof BudgetCard.Root>;

// Story 1: Default - Complete structure (No Limite)
export const Default: Story = {
  args: {
    budget: MOCK_BUDGET_NO_LIMITE,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Header>
          <BudgetCard.Category />
          <BudgetCard.StatusBadge />
        </BudgetCard.Header>

        <BudgetCard.Body>
          <BudgetCard.ProgressBar />
          <BudgetCard.Amounts />
          <BudgetCard.Period />
        </BudgetCard.Body>

        <BudgetCard.Footer>
          <BudgetCard.TransactionCount />
          <BudgetCard.Actions onEdit={fn()} onDelete={fn()} onViewTransactions={fn()} />
        </BudgetCard.Footer>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 2: ProximoLimite - Near budget limit (warning state)
export const ProximoLimite: Story = {
  args: {
    budget: MOCK_BUDGET_PROXIMO_LIMITE,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Header>
          <BudgetCard.Category />
          <BudgetCard.StatusBadge />
        </BudgetCard.Header>

        <BudgetCard.Body>
          <BudgetCard.ProgressBar />
          <BudgetCard.Amounts />
          <BudgetCard.Period />
        </BudgetCard.Body>

        <BudgetCard.Footer>
          <BudgetCard.TransactionCount />
          <BudgetCard.Actions onEdit={fn()} onDelete={fn()} onViewTransactions={fn()} />
        </BudgetCard.Footer>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 3: Estourado - Over budget limit (error state)
export const Estourado: Story = {
  args: {
    budget: MOCK_BUDGET_ESTOURADO,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Header>
          <BudgetCard.Category />
          <BudgetCard.StatusBadge />
        </BudgetCard.Header>

        <BudgetCard.Body>
          <BudgetCard.ProgressBar />
          <BudgetCard.Amounts />
          <BudgetCard.Period />
        </BudgetCard.Body>

        <BudgetCard.Footer>
          <BudgetCard.TransactionCount />
          <BudgetCard.Actions onEdit={fn()} onDelete={fn()} onViewTransactions={fn()} />
        </BudgetCard.Footer>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 4: Minimal - Only essential components
export const Minimal: Story = {
  args: {
    budget: MOCK_BUDGET_NO_LIMITE,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Category />
        <BudgetCard.ProgressBar />
        <BudgetCard.Amounts />
      </BudgetCard.Root>
    </div>
  ),
};

// Story 5: WithoutIcon - Category without icon
export const WithoutIcon: Story = {
  args: {
    budget: MOCK_BUDGET_NO_ICON,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Header>
          <BudgetCard.Category />
          <BudgetCard.StatusBadge />
        </BudgetCard.Header>

        <BudgetCard.Body>
          <BudgetCard.ProgressBar />
          <BudgetCard.Amounts />
        </BudgetCard.Body>

        <BudgetCard.Footer>
          <BudgetCard.TransactionCount />
          <BudgetCard.Actions onEdit={fn()} onDelete={fn()} />
        </BudgetCard.Footer>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 6: CustomLayout - Demonstrates composition flexibility
export const CustomLayout: Story = {
  args: {
    budget: MOCK_BUDGET_NO_LIMITE,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        {/* Status badge first */}
        <div className="mb-3 flex justify-end">
          <BudgetCard.StatusBadge />
        </div>

        {/* Category and amounts side by side */}
        <div className="mb-3 flex items-center justify-between">
          <BudgetCard.Category />
          <div className="text-right">
            <div className="text-sm text-gray-600">Gasto/Limite</div>
            <div className="text-lg font-bold text-gray-900">
              R$ {args.budget.gasto} / R$ {args.budget.limite}
            </div>
          </div>
        </div>

        {/* Progress bar with no label */}
        <div className="mb-3">
          <BudgetCard.ProgressBar showLabel={false} />
        </div>

        {/* Period and transaction count */}
        <div className="flex justify-between">
          <BudgetCard.Period />
          <BudgetCard.TransactionCount />
        </div>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 7: WithoutActions - Card without action buttons
export const WithoutActions: Story = {
  args: {
    budget: MOCK_BUDGET_NO_LIMITE,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Header>
          <BudgetCard.Category />
          <BudgetCard.StatusBadge />
        </BudgetCard.Header>

        <BudgetCard.Body>
          <BudgetCard.ProgressBar />
          <BudgetCard.Amounts />
          <BudgetCard.Period />
        </BudgetCard.Body>

        <BudgetCard.Footer>
          <BudgetCard.TransactionCount />
        </BudgetCard.Footer>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 8 (Bonus): Interactive - With working callbacks
export const Interactive: Story = {
  args: {
    budget: MOCK_BUDGET_NO_LIMITE,
  },
  render: (args) => (
    <div className="w-[500px]">
      <BudgetCard.Root budget={args.budget}>
        <BudgetCard.Header>
          <BudgetCard.Category />
          <BudgetCard.StatusBadge />
        </BudgetCard.Header>

        <BudgetCard.Body>
          <BudgetCard.ProgressBar />
          <BudgetCard.Amounts />
          <BudgetCard.Period />
        </BudgetCard.Body>

        <BudgetCard.Footer>
          <BudgetCard.TransactionCount />
          <BudgetCard.Actions
            onEdit={(id) => alert(`Edit budget ${id}`)}
            onDelete={(id) => {
              if (confirm(`Delete budget ${id}?`)) {
                alert('Budget deleted!');
              }
            }}
            onViewTransactions={(id) => alert(`View transactions for budget ${id}`)}
          />
        </BudgetCard.Footer>
      </BudgetCard.Root>
    </div>
  ),
};

// Story 9 (Bonus): Comparison - Multiple budgets side by side
export const Comparison: Story = {
  render: () => (
    <div className="flex gap-4">
      <div className="w-[300px]">
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Header>
            <BudgetCard.Category />
            <BudgetCard.StatusBadge />
          </BudgetCard.Header>
          <BudgetCard.Body>
            <BudgetCard.ProgressBar showLabel={false} />
            <BudgetCard.Amounts />
          </BudgetCard.Body>
        </BudgetCard.Root>
      </div>

      <div className="w-[300px]">
        <BudgetCard.Root budget={MOCK_BUDGET_PROXIMO_LIMITE}>
          <BudgetCard.Header>
            <BudgetCard.Category />
            <BudgetCard.StatusBadge />
          </BudgetCard.Header>
          <BudgetCard.Body>
            <BudgetCard.ProgressBar showLabel={false} />
            <BudgetCard.Amounts />
          </BudgetCard.Body>
        </BudgetCard.Root>
      </div>

      <div className="w-[300px]">
        <BudgetCard.Root budget={MOCK_BUDGET_ESTOURADO}>
          <BudgetCard.Header>
            <BudgetCard.Category />
            <BudgetCard.StatusBadge />
          </BudgetCard.Header>
          <BudgetCard.Body>
            <BudgetCard.ProgressBar showLabel={false} />
            <BudgetCard.Amounts />
          </BudgetCard.Body>
        </BudgetCard.Root>
      </div>
    </div>
  ),
};
