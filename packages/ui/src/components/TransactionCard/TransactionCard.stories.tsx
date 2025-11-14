// TransactionCard Storybook Stories

import type { Transacao } from '@my-billings/shared/types/transacao.types';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { TransactionCard } from './TransactionCard';

const MOCK_TRANSACTION_DESPESA: Transacao = {
  id: '1',
  descricao: 'Compra no Supermercado',
  valor: 245.5,
  tipo: 'despesa',
  status: 'pendente',
  data: '2025-01-15',
  meioPagamento: 'cartao',
  categoriaId: 'cat-1',
  usuarioId: 'user-1',
  recorrente: false,
  parcelada: true,
  numeroParcelas: 3,
  parcelaAtual: 1,
  tags: ['alimentação', 'supermercado'],
  anexos: [],
  createdAt: '2025-01-15T10:00:00Z',
  updatedAt: '2025-01-15T10:00:00Z',
  cartao: {
    id: 'card-1',
    nome: 'Cartão Nubank',
    ultimosDigitos: '5678',
  },
  conta: {
    id: 'acc-1',
    nome: 'Conta Corrente',
    tipo: 'corrente',
  },
};

const MOCK_TRANSACTION_RECEITA: Transacao = {
  id: '2',
  descricao: 'Salário',
  valor: 5000,
  tipo: 'receita',
  status: 'efetivada',
  data: '2025-01-05',
  dataEfetivacao: '2025-01-05',
  meioPagamento: 'pix',
  categoriaId: 'cat-2',
  usuarioId: 'user-1',
  recorrente: true,
  parcelada: false,
  tags: [],
  anexos: [],
  createdAt: '2025-01-05T10:00:00Z',
  updatedAt: '2025-01-05T10:00:00Z',
  conta: {
    id: 'acc-1',
    nome: 'Conta Corrente',
    tipo: 'corrente',
  },
};

const MOCK_TRANSACTION_CANCELADA: Transacao = {
  id: '3',
  descricao: 'Compra Online Cancelada',
  valor: 150,
  tipo: 'despesa',
  status: 'cancelada',
  data: '2025-01-10',
  meioPagamento: 'cartao',
  categoriaId: 'cat-3',
  usuarioId: 'user-1',
  recorrente: false,
  parcelada: false,
  tags: ['eletrônicos'],
  anexos: [],
  createdAt: '2025-01-10T10:00:00Z',
  updatedAt: '2025-01-10T10:00:00Z',
};

const MOCK_TRANSACTION_PIX: Transacao = {
  id: '4',
  descricao: 'Pagamento de Aluguel',
  valor: 1500,
  tipo: 'despesa',
  status: 'efetivada',
  data: '2025-01-10',
  dataEfetivacao: '2025-01-10',
  meioPagamento: 'pix',
  categoriaId: 'cat-4',
  usuarioId: 'user-1',
  recorrente: true,
  parcelada: false,
  tags: ['moradia', 'aluguel'],
  anexos: [],
  createdAt: '2025-01-10T10:00:00Z',
  updatedAt: '2025-01-10T10:00:00Z',
  conta: {
    id: 'acc-1',
    nome: 'Conta Corrente',
    tipo: 'corrente',
  },
};

const MOCK_TRANSACTION_BOLETO: Transacao = {
  id: '5',
  descricao: 'Conta de Luz',
  valor: 180.75,
  tipo: 'despesa',
  status: 'pendente',
  data: '2025-01-20',
  meioPagamento: 'boleto',
  categoriaId: 'cat-5',
  usuarioId: 'user-1',
  recorrente: true,
  parcelada: false,
  tags: ['contas'],
  anexos: [],
  createdAt: '2025-01-20T10:00:00Z',
  updatedAt: '2025-01-20T10:00:00Z',
  conta: {
    id: 'acc-1',
    nome: 'Conta Corrente',
    tipo: 'corrente',
  },
};

const MOCK_TRANSACTION_DEBITO: Transacao = {
  id: '6',
  descricao: 'Compra na Farmácia',
  valor: 85.3,
  tipo: 'despesa',
  status: 'efetivada',
  data: '2025-01-12',
  dataEfetivacao: '2025-01-12',
  meioPagamento: 'cartao',
  categoriaId: 'cat-6',
  usuarioId: 'user-1',
  recorrente: false,
  parcelada: false,
  tags: ['saúde'],
  anexos: [],
  createdAt: '2025-01-12T10:00:00Z',
  updatedAt: '2025-01-12T10:00:00Z',
  cartao: {
    id: 'card-2',
    nome: 'Cartão Débito',
    ultimosDigitos: '5432',
  },
  conta: {
    id: 'acc-1',
    nome: 'Conta Corrente',
    tipo: 'corrente',
  },
};

const MOCK_TRANSACTION_DINHEIRO: Transacao = {
  id: '7',
  descricao: 'Lanche',
  valor: 25.5,
  tipo: 'despesa',
  status: 'efetivada',
  data: '2025-01-18',
  dataEfetivacao: '2025-01-18',
  meioPagamento: 'dinheiro',
  categoriaId: 'cat-7',
  usuarioId: 'user-1',
  recorrente: false,
  parcelada: false,
  tags: ['alimentação'],
  anexos: [],
  createdAt: '2025-01-18T10:00:00Z',
  updatedAt: '2025-01-18T10:00:00Z',
};

const meta: Meta<typeof TransactionCard.Root> = {
  title: 'Domain/TransactionCard',
  component: TransactionCard.Root,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    transaction: {
      description: 'Transaction object with all transaction data',
    },
  },
};

export default meta;
type Story = StoryObj<typeof TransactionCard.Root>;

// Story 1: Default - Complete structure with all components
export const Default: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DESPESA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions
            onEdit={fn()}
            onDelete={fn()}
            onEfetivar={fn()}
            onCancelar={fn()}
          />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 2: Receita - Income transaction
export const Receita: Story = {
  args: {
    transaction: MOCK_TRANSACTION_RECEITA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions onEdit={fn()} onDelete={fn()} onCancelar={fn()} />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 3: Cancelada - Cancelled transaction
export const Cancelada: Story = {
  args: {
    transaction: MOCK_TRANSACTION_CANCELADA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions onEdit={fn()} onDelete={fn()} />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 4: Minimal - Only essential components
export const Minimal: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DESPESA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Title />
        <TransactionCard.Amount />
      </TransactionCard.Root>
    </div>
  ),
};

// Story 5: CustomLayout - Demonstrates composition flexibility
export const CustomLayout: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DESPESA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        {/* Amount first! */}
        <div className="mb-3">
          <TransactionCard.Amount />
        </div>

        {/* Title and badges together */}
        <div className="mb-3 space-y-2">
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </div>

        {/* Meta and payment details combined */}
        <div className="mb-3 space-y-2">
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </div>

        {/* Actions at the end */}
        <TransactionCard.Actions onEdit={fn()} onDelete={fn()} onEfetivar={fn()} />
      </TransactionCard.Root>
    </div>
  ),
};

// Story 6: WithoutActions - Card without action buttons
export const WithoutActions: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DESPESA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 7: PIX Payment
export const PIX: Story = {
  args: {
    transaction: MOCK_TRANSACTION_PIX,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions onEdit={fn()} onDelete={fn()} />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 8: Boleto Payment
export const Boleto: Story = {
  args: {
    transaction: MOCK_TRANSACTION_BOLETO,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions onEdit={fn()} onDelete={fn()} onEfetivar={fn()} />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 9: Debit Card Payment
export const DebitCard: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DEBITO,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions onEdit={fn()} onDelete={fn()} />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 10: Cash Payment
export const Cash: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DINHEIRO,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions onEdit={fn()} onDelete={fn()} />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};

// Story 11 (Bonus): Interactive - With working callbacks
export const Interactive: Story = {
  args: {
    transaction: MOCK_TRANSACTION_DESPESA,
  },
  render: (args) => (
    <div className="w-[500px]">
      <TransactionCard.Root transaction={args.transaction}>
        <TransactionCard.Header>
          <TransactionCard.Title />
          <TransactionCard.Badges />
        </TransactionCard.Header>

        <TransactionCard.Body>
          <TransactionCard.Meta />
          <TransactionCard.PaymentDetails />
        </TransactionCard.Body>

        <TransactionCard.Footer>
          <TransactionCard.Amount />
          <TransactionCard.Actions
            onEdit={(id) => alert(`Edit transaction ${id}`)}
            onDelete={(id) => {
              if (confirm(`Delete transaction ${id}?`)) {
                alert('Transaction deleted!');
              }
            }}
            onEfetivar={(id) => alert(`Efetivar transaction ${id}`)}
          />
        </TransactionCard.Footer>
      </TransactionCard.Root>
    </div>
  ),
};
