import type { Meta, StoryObj } from '@storybook/react';
import { CartaoCard } from './CartaoCard';
import type { Cartao, FaturaData } from './CartaoCard.types';

const meta: Meta<typeof CartaoCard.Root> = {
  title: 'Components/CartaoCard',
  component: CartaoCard.Root,
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof CartaoCard.Root>;

const cartaoCredito: Cartao = {
  _id: '1',
  nome: 'Nubank',
  tipo: 'credito',
  bandeira: 'mastercard',
  ultimosDigitos: '4532',
  diaVencimento: 15,
  diaFechamento: 10,
  limite: 5000,
  ativo: true,
};

const faturaDataBaixa: FaturaData = {
  faturaAtual: 1250,
  limiteDisponivel: 3750,
  percentualUso: 25,
  alertaLimite: false,
};

const faturaDataMedia: FaturaData = {
  faturaAtual: 3000,
  limiteDisponivel: 2000,
  percentualUso: 60,
  alertaLimite: false,
};

const faturaDataAlta: FaturaData = {
  faturaAtual: 4500,
  limiteDisponivel: 500,
  percentualUso: 90,
  alertaLimite: true,
};

const cartaoDebito: Cartao = {
  _id: '2',
  nome: 'Santander Débito',
  tipo: 'debito',
  bandeira: 'visa',
  ultimosDigitos: '8765',
  limite: 1000,
  ativo: true,
};

const cartaoInativo: Cartao = {
  _id: '3',
  nome: 'Cartão Antigo',
  tipo: 'credito',
  bandeira: 'elo',
  ultimosDigitos: '1234',
  diaVencimento: 5,
  diaFechamento: 1,
  limite: 3000,
  ativo: false,
};

export const CreditoUsoBaixo: Story = {
  args: {
    cartao: cartaoCredito,
    faturaData: faturaDataBaixa,
  },
  render: (args) => (
    <CartaoCard.Root {...args}>
      <CartaoCard.Header>
        <CartaoCard.Title />
        <CartaoCard.Badges />
      </CartaoCard.Header>

      <CartaoCard.Body>
        <CartaoCard.Info />
        <CartaoCard.Limite />
      </CartaoCard.Body>

      <CartaoCard.Footer>
        <div />
        <CartaoCard.Actions onEdit={(_id) => {}} onDelete={(_id) => {}} />
      </CartaoCard.Footer>
    </CartaoCard.Root>
  ),
};

export const CreditoUsoMedio: Story = {
  args: {
    cartao: cartaoCredito,
    faturaData: faturaDataMedia,
  },
  render: (args) => (
    <CartaoCard.Root {...args}>
      <CartaoCard.Header>
        <CartaoCard.Title />
        <CartaoCard.Badges />
      </CartaoCard.Header>

      <CartaoCard.Body>
        <CartaoCard.Info />
        <CartaoCard.Limite />
      </CartaoCard.Body>

      <CartaoCard.Footer>
        <div />
        <CartaoCard.Actions onEdit={(_id) => {}} onDelete={(_id) => {}} />
      </CartaoCard.Footer>
    </CartaoCard.Root>
  ),
};

export const CreditoUsoAlto: Story = {
  args: {
    cartao: cartaoCredito,
    faturaData: faturaDataAlta,
  },
  render: (args) => (
    <CartaoCard.Root {...args}>
      <CartaoCard.Header>
        <CartaoCard.Title />
        <CartaoCard.Badges />
      </CartaoCard.Header>

      <CartaoCard.Body>
        <CartaoCard.Info />
        <CartaoCard.Limite />
      </CartaoCard.Body>

      <CartaoCard.Footer>
        <div />
        <CartaoCard.Actions onEdit={(_id) => {}} onDelete={(_id) => {}} />
      </CartaoCard.Footer>
    </CartaoCard.Root>
  ),
};

export const Debito: Story = {
  args: {
    cartao: cartaoDebito,
  },
  render: (args) => (
    <CartaoCard.Root {...args}>
      <CartaoCard.Header>
        <CartaoCard.Title />
        <CartaoCard.Badges />
      </CartaoCard.Header>

      <CartaoCard.Body>
        <CartaoCard.Info />
        <CartaoCard.Limite />
      </CartaoCard.Body>

      <CartaoCard.Footer>
        <div />
        <CartaoCard.Actions onEdit={(_id) => {}} onDelete={(_id) => {}} />
      </CartaoCard.Footer>
    </CartaoCard.Root>
  ),
};

export const Inativo: Story = {
  args: {
    cartao: cartaoInativo,
    faturaData: faturaDataBaixa,
  },
  render: (args) => (
    <CartaoCard.Root {...args}>
      <CartaoCard.Header>
        <CartaoCard.Title />
        <CartaoCard.Badges />
      </CartaoCard.Header>

      <CartaoCard.Body>
        <CartaoCard.Info />
        <CartaoCard.Limite />
      </CartaoCard.Body>

      <CartaoCard.Footer>
        <div />
        <CartaoCard.Actions onEdit={(_id) => {}} onDelete={(_id) => {}} />
      </CartaoCard.Footer>
    </CartaoCard.Root>
  ),
};
