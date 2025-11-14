// TransactionCard Unit Tests - Following TDD principles

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TransactionCard } from './TransactionCard';
import type { Transaction } from './TransactionCard.types';

const MOCK_TRANSACTION_DESPESA: Transaction = {
  id: '123',
  descricao: 'Teste Despesa',
  valor: 100,
  tipo: 'despesa',
  status: 'pendente',
  data: new Date('2025-01-15'),
  meioPagamento: 'Cartão de Crédito',
  numeroCartao: '1234567812345678',
  conta: 'Conta Corrente',
  parcelada: true,
  numeroParcela: 1,
  totalParcelas: 3,
  tags: ['alimentação', 'restaurante'],
};

const MOCK_TRANSACTION_RECEITA: Transaction = {
  id: '456',
  descricao: 'Teste Receita',
  valor: 5000,
  tipo: 'receita',
  status: 'efetivada',
  data: new Date('2025-01-20'),
};

describe('TransactionCard Compound Component', () => {
  describe('TransactionCard.Root', () => {
    it('should provide transaction via context', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Title />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Teste Despesa')).toBeInTheDocument();
    });

    it('should throw error if transaction is null', () => {
      // @ts-expect-error Testing runtime validation
      expect(() =>
        render(
          <TransactionCard.Root transaction={null}>
            <div>Child</div>
          </TransactionCard.Root>
        )
      ).toThrow('TransactionCard.Root requires a valid transaction');
    });

    it('should apply custom className', () => {
      const { container } = render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA} className="custom-class">
          <div>Content</div>
        </TransactionCard.Root>
      );
      const root = container.firstChild as HTMLElement;
      expect(root.className).toContain('custom-class');
    });
  });

  describe('TransactionCard Context', () => {
    it('should throw error when used outside Root', () => {
      expect(() => render(<TransactionCard.Title />)).toThrow(
        'TransactionCard.* components must be used within TransactionCard.Root'
      );
    });
  });

  describe('TransactionCard.Title', () => {
    it('should render transaction.descricao from context', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Title />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Teste Despesa')).toBeInTheDocument();
    });
  });

  describe('TransactionCard.Badges', () => {
    it('should render status badge with correct color for pendente', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Badges />
        </TransactionCard.Root>
      );
      const badge = screen.getByText('Pendente');
      expect(badge).toBeInTheDocument();
      expect(badge.className).toContain('bg-yellow-100');
    });

    it('should render status badge with correct color for efetivada', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.Badges />
        </TransactionCard.Root>
      );
      const badge = screen.getByText('Efetivada');
      expect(badge).toBeInTheDocument();
      expect(badge.className).toContain('bg-green-100');
    });

    it('should render installment badge when parcelada is true', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Badges />
        </TransactionCard.Root>
      );
      expect(screen.getByText('1/3')).toBeInTheDocument();
    });

    it('should not render installment badge when parcelada is false', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.Badges />
        </TransactionCard.Root>
      );
      expect(screen.queryByText(/\d+\/\d+/)).not.toBeInTheDocument();
    });
  });

  describe('TransactionCard.Meta', () => {
    it('should render formatted date', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Meta />
        </TransactionCard.Root>
      );
      // Date formatting depends on timezone, so use regex to allow any valid date format
      expect(screen.getByText(/Data:/)).toBeInTheDocument();
      expect(screen.getByText(/\d{2}\/\d{2}\/\d{4}/)).toBeInTheDocument();
    });

    it('should render payment method when present', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Meta />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Pagamento:')).toBeInTheDocument();
      expect(screen.getByText('Cartão de Crédito')).toBeInTheDocument();
    });

    it('should render tags when present', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Meta />
        </TransactionCard.Root>
      );
      expect(screen.getByText('alimentação')).toBeInTheDocument();
      expect(screen.getByText('restaurante')).toBeInTheDocument();
    });
  });

  describe('TransactionCard.PaymentDetails', () => {
    it('should mask card number showing only last 4 digits', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.PaymentDetails />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Cartão:')).toBeInTheDocument();
      expect(screen.getByText('**** 5678')).toBeInTheDocument();
    });

    it('should render account when present', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.PaymentDetails />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Conta:')).toBeInTheDocument();
      expect(screen.getByText('Conta Corrente')).toBeInTheDocument();
    });

    it('should not render when no payment details', () => {
      const { container } = render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.PaymentDetails />
        </TransactionCard.Root>
      );
      expect(container.textContent).toBe('');
    });
  });

  describe('TransactionCard.Amount', () => {
    it('should render transaction.valor from context', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Amount />
        </TransactionCard.Root>
      );
      expect(screen.getByText(/R\$\s*100,00/)).toBeInTheDocument();
    });

    it('should apply red color for despesa', () => {
      const { container } = render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Amount />
        </TransactionCard.Root>
      );
      const amount = container.querySelector('.text-red-600');
      expect(amount).toBeInTheDocument();
    });

    it('should apply green color for receita', () => {
      const { container } = render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.Amount />
        </TransactionCard.Root>
      );
      const amount = container.querySelector('.text-green-600');
      expect(amount).toBeInTheDocument();
    });

    it('should show minus sign for despesa', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Amount />
        </TransactionCard.Root>
      );
      expect(screen.getByText(/-\s*R\$/)).toBeInTheDocument();
    });

    it('should show plus sign for receita', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.Amount />
        </TransactionCard.Root>
      );
      expect(screen.getByText(/\+\s*R\$/)).toBeInTheDocument();
    });
  });

  describe('TransactionCard.Actions', () => {
    it('should only require callback props', () => {
      const onEdit = vi.fn();
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Actions onEdit={onEdit} />
        </TransactionCard.Root>
      );
      // No need to pass transaction as prop!
      expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
    });

    it('should call onEdit with transaction.id from context', () => {
      const onEdit = vi.fn();
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Actions onEdit={onEdit} />
        </TransactionCard.Root>
      );
      screen.getByRole('button', { name: /editar/i }).click();
      expect(onEdit).toHaveBeenCalledWith('123');
    });

    it('should show Efetivar button when status is pendente', () => {
      const onEfetivar = vi.fn();
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Actions onEfetivar={onEfetivar} />
        </TransactionCard.Root>
      );
      expect(screen.getByRole('button', { name: /efetivar/i })).toBeInTheDocument();
    });

    it('should show Cancelar button when status is efetivada', () => {
      const onCancelar = vi.fn();
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.Actions onCancelar={onCancelar} />
        </TransactionCard.Root>
      );
      expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument();
    });

    it('should not show Efetivar button when status is efetivada', () => {
      const onEfetivar = vi.fn();
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_RECEITA}>
          <TransactionCard.Actions onEfetivar={onEfetivar} />
        </TransactionCard.Root>
      );
      expect(screen.queryByRole('button', { name: /efetivar/i })).not.toBeInTheDocument();
    });
  });

  describe('Composition Flexibility', () => {
    it('should allow custom layout', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Amount /> {/* Invertido! */}
          <TransactionCard.Title />
          <TransactionCard.Actions onEdit={vi.fn()} />
        </TransactionCard.Root>
      );
      expect(screen.getByText('Teste Despesa')).toBeInTheDocument();
      expect(screen.getByText(/R\$/)).toBeInTheDocument();
    });

    it('should allow omitting optional components', () => {
      render(
        <TransactionCard.Root transaction={MOCK_TRANSACTION_DESPESA}>
          <TransactionCard.Title />
          {/* No badges, no meta, no actions */}
        </TransactionCard.Root>
      );
      expect(screen.getByText('Teste Despesa')).toBeInTheDocument();
      expect(screen.queryByText('Pendente')).not.toBeInTheDocument();
    });
  });
});
