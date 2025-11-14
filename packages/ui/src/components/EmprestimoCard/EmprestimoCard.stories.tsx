import type { Meta, StoryObj } from '@storybook/react';
import { EmprestimoCard } from './EmprestimoCard';
import type { Emprestimo } from './EmprestimoCard.types';

const meta: Meta<typeof EmprestimoCard.Root> = {
  title: 'Components/EmprestimoCard',
  component: EmprestimoCard.Root,
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof EmprestimoCard.Root>;

const emprestimoAtivo: Emprestimo = {
  _id: '1',
  descricao: 'Empréstimo para reforma da casa',
  valorTotal: 50000,
  taxaJuros: 1.5,
  dataInicio: '2024-01-01',
  dataFim: '2026-12-01',
  numeroParcelas: 36,
  valorParcela: 1527.78,
  status: 'ativo',
  observacoes: 'Empréstimo aprovado com garantia do imóvel',
};

const emprestimoQuitado: Emprestimo = {
  _id: '2',
  descricao: 'Empréstimo para carro',
  valorTotal: 30000,
  taxaJuros: 2.0,
  dataInicio: '2023-06-01',
  dataFim: '2024-05-01',
  numeroParcelas: 12,
  valorParcela: 2750,
  status: 'quitado',
};

const emprestimoAtrasado: Emprestimo = {
  _id: '3',
  descricao: 'Capital de giro',
  valorTotal: 80000,
  taxaJuros: 3.5,
  dataInicio: '2024-03-01',
  dataFim: '2025-02-01',
  numeroParcelas: 12,
  valorParcela: 7466.67,
  status: 'atrasado',
  observacoes: 'Pagamento em atraso desde outubro',
};

export const Ativo: Story = {
  args: {
    emprestimo: emprestimoAtivo,
  },
  render: (args) => (
    <EmprestimoCard.Root {...args}>
      <EmprestimoCard.Header>
        <EmprestimoCard.Title />
        <EmprestimoCard.Badge />
      </EmprestimoCard.Header>

      <EmprestimoCard.Body>
        <EmprestimoCard.Details />
      </EmprestimoCard.Body>

      <EmprestimoCard.Footer>
        <div />
        <EmprestimoCard.Actions onViewParcelas={() => {}} onEdit={() => {}} onDelete={() => {}} />
      </EmprestimoCard.Footer>
    </EmprestimoCard.Root>
  ),
};

export const Quitado: Story = {
  args: {
    emprestimo: emprestimoQuitado,
  },
  render: (args) => (
    <EmprestimoCard.Root {...args}>
      <EmprestimoCard.Header>
        <EmprestimoCard.Title />
        <EmprestimoCard.Badge />
      </EmprestimoCard.Header>

      <EmprestimoCard.Body>
        <EmprestimoCard.Details />
      </EmprestimoCard.Body>

      <EmprestimoCard.Footer>
        <div />
        <EmprestimoCard.Actions onViewParcelas={() => {}} onEdit={() => {}} onDelete={() => {}} />
      </EmprestimoCard.Footer>
    </EmprestimoCard.Root>
  ),
};

export const Atrasado: Story = {
  args: {
    emprestimo: emprestimoAtrasado,
  },
  render: (args) => (
    <EmprestimoCard.Root {...args}>
      <EmprestimoCard.Header>
        <EmprestimoCard.Title />
        <EmprestimoCard.Badge />
      </EmprestimoCard.Header>

      <EmprestimoCard.Body>
        <EmprestimoCard.Details />
      </EmprestimoCard.Body>

      <EmprestimoCard.Footer>
        <div />
        <EmprestimoCard.Actions onViewParcelas={() => {}} onEdit={() => {}} onDelete={() => {}} />
      </EmprestimoCard.Footer>
    </EmprestimoCard.Root>
  ),
};

export const SemObservacoes: Story = {
  args: {
    emprestimo: emprestimoQuitado,
  },
  render: (args) => (
    <EmprestimoCard.Root {...args}>
      <EmprestimoCard.Header>
        <EmprestimoCard.Title />
        <EmprestimoCard.Badge />
      </EmprestimoCard.Header>

      <EmprestimoCard.Body>
        <EmprestimoCard.Details />
      </EmprestimoCard.Body>

      <EmprestimoCard.Footer>
        <div />
        <EmprestimoCard.Actions onViewParcelas={() => {}} onEdit={() => {}} onDelete={() => {}} />
      </EmprestimoCard.Footer>
    </EmprestimoCard.Root>
  ),
};
