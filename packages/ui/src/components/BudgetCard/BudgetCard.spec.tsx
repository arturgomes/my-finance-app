// BudgetCard Unit Tests - Following TDD principles

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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

describe('BudgetCard Compound Component', () => {
  describe('BudgetCard.Root', () => {
    it('should provide budget via context', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Category />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Alimentação')).toBeInTheDocument();
    });

    it('should throw error if budget is null', () => {
      // @ts-expect-error Testing runtime validation
      expect(() =>
        render(
          <BudgetCard.Root budget={null}>
            <div>Child</div>
          </BudgetCard.Root>
        )
      ).toThrow('BudgetCard.Root requires a valid budget');
    });

    it('should apply custom className', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE} className="custom-class">
          <div>Content</div>
        </BudgetCard.Root>
      );
      const root = container.firstChild as HTMLElement;
      expect(root.className).toContain('custom-class');
    });

    it('should calculate percentual correctly', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      // 500/1000 = 50%
      expect(screen.getByText('50.0%')).toBeInTheDocument();
    });

    it('should calculate saldo correctly', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Amounts />
        </BudgetCard.Root>
      );
      // Saldo = 1000 - 500 = 500
      // Check specifically for the green-colored saldo element
      const saldoElement = container.querySelector('.text-green-600');
      expect(saldoElement?.textContent).toMatch(/R\$\s*500,00/);
    });

    it('should determine status as no-limite when percentual < 80', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.StatusBadge />
        </BudgetCard.Root>
      );
      expect(screen.getByText('No Limite')).toBeInTheDocument();
    });

    it('should determine status as proximo-limite when percentual >= 80', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_PROXIMO_LIMITE}>
          <BudgetCard.StatusBadge />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Próximo ao Limite')).toBeInTheDocument();
    });

    it('should determine status as estourado when percentual >= 100', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_ESTOURADO}>
          <BudgetCard.StatusBadge />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Estourado')).toBeInTheDocument();
    });
  });

  describe('BudgetCard Context', () => {
    it('should throw error when used outside Root', () => {
      expect(() => render(<BudgetCard.Category />)).toThrow(
        'BudgetCard.* components must be used within BudgetCard.Root'
      );
    });
  });

  describe('BudgetCard.Category', () => {
    it('should render budget.categoria from context', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Category />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Alimentação')).toBeInTheDocument();
    });

    it('should render icon when present', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Category />
        </BudgetCard.Root>
      );
      expect(screen.getByText('🍔')).toBeInTheDocument();
    });

    it('should not render icon when absent', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_ICON}>
          <BudgetCard.Category />
        </BudgetCard.Root>
      );
      const container = screen.getByText('Educação').parentElement;
      expect(container?.textContent).not.toContain('🍔');
    });
  });

  describe('BudgetCard.ProgressBar', () => {
    it('should render progress bar with correct percentage', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      expect(screen.getByText('50.0%')).toBeInTheDocument();
    });

    it('should show label by default', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Progresso')).toBeInTheDocument();
    });

    it('should hide label when showLabel is false', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.ProgressBar showLabel={false} />
        </BudgetCard.Root>
      );
      expect(screen.queryByText('Progresso')).not.toBeInTheDocument();
    });

    it('should apply green color for no-limite status', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      const progressBar = container.querySelector('.bg-green-500');
      expect(progressBar).toBeInTheDocument();
    });

    it('should apply yellow color for proximo-limite status', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_PROXIMO_LIMITE}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      const progressBar = container.querySelector('.bg-yellow-500');
      expect(progressBar).toBeInTheDocument();
    });

    it('should apply red color for estourado status', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_ESTOURADO}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      const progressBar = container.querySelector('.bg-red-500');
      expect(progressBar).toBeInTheDocument();
    });

    it('should cap progress bar width at 100%', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_ESTOURADO}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      const progressBar = container.querySelector('.bg-red-500') as HTMLElement;
      expect(progressBar.style.width).toBe('100%');
    });
  });

  describe('BudgetCard.Amounts', () => {
    it('should render gasto, limite, and saldo', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Amounts />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Gasto')).toBeInTheDocument();
      expect(screen.getByText('Limite')).toBeInTheDocument();
      expect(screen.getByText('Saldo')).toBeInTheDocument();
    });

    it('should format amounts as BRL currency', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Amounts />
        </BudgetCard.Root>
      );
      // Use getAllByText for values that appear multiple times
      const amounts = screen.getAllByText(/R\$\s*500,00/);
      expect(amounts.length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/R\$\s*1\.000,00/)).toBeInTheDocument(); // Limite
    });

    it('should apply green color to positive saldo', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Amounts />
        </BudgetCard.Root>
      );
      const saldoElement = container.querySelector('.text-green-600');
      expect(saldoElement).toBeInTheDocument();
    });

    it('should apply red color to negative saldo', () => {
      const { container } = render(
        <BudgetCard.Root budget={MOCK_BUDGET_ESTOURADO}>
          <BudgetCard.Amounts />
        </BudgetCard.Root>
      );
      const saldoElement = container.querySelector('.text-red-600');
      expect(saldoElement).toBeInTheDocument();
    });
  });

  describe('BudgetCard.StatusBadge', () => {
    it('should render correct label for no-limite', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.StatusBadge />
        </BudgetCard.Root>
      );
      expect(screen.getByText('No Limite')).toBeInTheDocument();
    });

    it('should render correct label for proximo-limite', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_PROXIMO_LIMITE}>
          <BudgetCard.StatusBadge />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Próximo ao Limite')).toBeInTheDocument();
    });

    it('should render correct label for estourado', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_ESTOURADO}>
          <BudgetCard.StatusBadge />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Estourado')).toBeInTheDocument();
    });
  });

  describe('BudgetCard.Period', () => {
    it('should render budget.periodo from context', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Period />
        </BudgetCard.Root>
      );
      expect(screen.getByText(/Período:/)).toBeInTheDocument();
      expect(screen.getByText(/Janeiro 2025/)).toBeInTheDocument();
    });
  });

  describe('BudgetCard.TransactionCount', () => {
    it('should render transaction count when present', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.TransactionCount />
        </BudgetCard.Root>
      );
      expect(screen.getByText('15')).toBeInTheDocument();
      expect(screen.getByText(/transações/)).toBeInTheDocument();
    });

    it('should use singular form for 1 transaction', () => {
      const budget = { ...MOCK_BUDGET_NO_LIMITE, transacoes: 1 };
      render(
        <BudgetCard.Root budget={budget}>
          <BudgetCard.TransactionCount />
        </BudgetCard.Root>
      );
      expect(screen.getByText(/transação$/)).toBeInTheDocument();
    });

    it('should not render when transacoes is undefined', () => {
      const budget = { ...MOCK_BUDGET_NO_LIMITE };
      delete budget.transacoes;
      const { container } = render(
        <BudgetCard.Root budget={budget}>
          <BudgetCard.TransactionCount />
        </BudgetCard.Root>
      );
      expect(container.textContent).toBe('');
    });
  });

  describe('BudgetCard.Actions', () => {
    it('should only require callback props', () => {
      const onEdit = vi.fn();
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Actions onEdit={onEdit} />
        </BudgetCard.Root>
      );
      expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
    });

    it('should call onEdit with budget.id from context', () => {
      const onEdit = vi.fn();
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Actions onEdit={onEdit} />
        </BudgetCard.Root>
      );
      screen.getByRole('button', { name: /editar/i }).click();
      expect(onEdit).toHaveBeenCalledWith('1');
    });

    it('should call onDelete with budget.id from context', () => {
      const onDelete = vi.fn();
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Actions onDelete={onDelete} />
        </BudgetCard.Root>
      );
      screen.getByRole('button', { name: /excluir/i }).click();
      expect(onDelete).toHaveBeenCalledWith('1');
    });

    it('should call onViewTransactions with budget.id from context', () => {
      const onViewTransactions = vi.fn();
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Actions onViewTransactions={onViewTransactions} />
        </BudgetCard.Root>
      );
      screen.getByRole('button', { name: /ver transações/i }).click();
      expect(onViewTransactions).toHaveBeenCalledWith('1');
    });

    it('should render only provided action buttons', () => {
      const onEdit = vi.fn();
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Actions onEdit={onEdit} />
        </BudgetCard.Root>
      );
      expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /excluir/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /ver transações/i })).not.toBeInTheDocument();
    });
  });

  describe('Composition Flexibility', () => {
    it('should allow custom layout', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.ProgressBar /> {/* Invertido! */}
          <BudgetCard.Category />
          <BudgetCard.Amounts />
        </BudgetCard.Root>
      );
      expect(screen.getByText('Alimentação')).toBeInTheDocument();
      expect(screen.getByText('50.0%')).toBeInTheDocument();
    });

    it('should allow omitting optional components', () => {
      render(
        <BudgetCard.Root budget={MOCK_BUDGET_NO_LIMITE}>
          <BudgetCard.Category />
          {/* No progress bar, no amounts, no actions */}
        </BudgetCard.Root>
      );
      expect(screen.getByText('Alimentação')).toBeInTheDocument();
      expect(screen.queryByText('50.0%')).not.toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero limite correctly', () => {
      const budget = { ...MOCK_BUDGET_NO_LIMITE, limite: 0, gasto: 0 };
      render(
        <BudgetCard.Root budget={budget}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      // Should show 0% and not divide by zero
      expect(screen.getByText('0.0%')).toBeInTheDocument();
    });

    it('should handle very large percentages correctly', () => {
      const budget = { ...MOCK_BUDGET_NO_LIMITE, limite: 100, gasto: 5000 };
      render(
        <BudgetCard.Root budget={budget}>
          <BudgetCard.ProgressBar />
        </BudgetCard.Root>
      );
      // Should show percentage > 100% but cap progress bar
      expect(screen.getByText('5000.0%')).toBeInTheDocument();
    });
  });
});
