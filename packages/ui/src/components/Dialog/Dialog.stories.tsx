import type { Transacao } from '@my-billings/shared/types/transacao.types';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../Button';
import { TransactionCard } from '../TransactionCard';
import { Dialog } from './Dialog';

const MOCK_TRANSACTION: Transacao = {
  id: '1',
  descricao: 'Compra no Supermercado Extra',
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

const meta = {
  title: 'Components/Dialog',
  component: Dialog.Root,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Dialog.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open Dialog</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />
          <Dialog.Title>Dialog Title</Dialog.Title>
          <Dialog.Description>
            This is a basic dialog with a title and description. Click the X button, press ESC, or
            click outside to close.
          </Dialog.Description>
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-700">Dialog content goes here.</p>
            <p className="text-sm text-gray-700">
              You can put any content you want inside the dialog.
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const WithTransactionCard: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>View Transaction Details</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />
          <TransactionCard.Root transaction={MOCK_TRANSACTION}>
            <TransactionCard.Header>
              <TransactionCard.Title />
              <TransactionCard.Badges />
            </TransactionCard.Header>

            <TransactionCard.Body>
              <TransactionCard.Meta />
              <TransactionCard.Amount />
              <TransactionCard.PaymentDetails />
            </TransactionCard.Body>

            <TransactionCard.Footer>
              <TransactionCard.Actions onEdit={() => {}} onDelete={() => {}} />
            </TransactionCard.Footer>
          </TransactionCard.Root>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const Controlled: Story = {
  render: () => {
    const ControlledExample = () => {
      const [open, setOpen] = useState(false);

      return (
        <div>
          <Dialog.Root
            open={open}
            onOpenChange={(details) => {
              setOpen(details.open);
            }}
          >
            <Dialog.Trigger asChild>
              <Button>Open Controlled Dialog</Button>
            </Dialog.Trigger>

            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Content>
                <Dialog.CloseTrigger />
                <Dialog.Title>Controlled Dialog</Dialog.Title>
                <Dialog.Description>
                  This dialog's state is controlled externally. The open state is: {String(open)}
                </Dialog.Description>
                <div className="mt-4">
                  <Button onClick={() => setOpen(false)}>Close from inside</Button>
                </div>
              </Dialog.Content>
            </Dialog.Positioner>
          </Dialog.Root>
        </div>
      );
    };

    return <ControlledExample />;
  },
};

export const NoCloseButton: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open Dialog</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>No Close Button</Dialog.Title>
          <Dialog.Description>
            This dialog has no close button. You can still close it by pressing ESC or clicking
            outside the dialog.
          </Dialog.Description>
          <div className="mt-4 text-sm text-gray-600">
            <p>Press ESC or click the backdrop to close.</p>
          </div>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const LongContent: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open Dialog with Long Content</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />
          <Dialog.Title>Long Scrollable Content</Dialog.Title>
          <Dialog.Description>
            This dialog contains a lot of content to demonstrate scrolling behavior.
          </Dialog.Description>
          <div className="mt-4 space-y-4">
            {Array.from({ length: 20 }, (_, i) => `paragraph-${i}`).map((id, i) => (
              <p key={id} className="text-sm text-gray-700">
                Paragraph {i + 1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,
                quis nostrud exercitation ullamco laboris.
              </p>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const CustomCloseButton: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open Dialog</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger aria-label="Dismiss">
            <Button variant="ghost" size="sm">
              Dismiss
            </Button>
          </Dialog.CloseTrigger>
          <Dialog.Title>Custom Close Button</Dialog.Title>
          <Dialog.Description>
            This dialog has a custom close button instead of the default X icon.
          </Dialog.Description>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const NoEscapeClose: Story = {
  render: () => (
    <Dialog.Root closeOnEscape={false}>
      <Dialog.Trigger asChild>
        <Button>Open Dialog</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />
          <Dialog.Title>No ESC Close</Dialog.Title>
          <Dialog.Description>
            This dialog cannot be closed by pressing ESC. You must click the close button or click
            outside.
          </Dialog.Description>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const NoBackdropClose: Story = {
  render: () => (
    <Dialog.Root closeOnInteractOutside={false}>
      <Dialog.Trigger asChild>
        <Button>Open Dialog</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />
          <Dialog.Title>No Backdrop Close</Dialog.Title>
          <Dialog.Description>
            This dialog cannot be closed by clicking the backdrop. You must click the close button
            or press ESC.
          </Dialog.Description>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};

export const CustomStyling: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open Custom Styled Dialog</Button>
      </Dialog.Trigger>

      <Dialog.Backdrop className="bg-purple-900/60" />
      <Dialog.Positioner>
        <Dialog.Content className="max-w-2xl bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300">
          <Dialog.CloseTrigger className="text-purple-600 hover:text-purple-900" />
          <Dialog.Title className="text-2xl text-purple-900">Custom Styled Dialog</Dialog.Title>
          <Dialog.Description className="text-purple-700">
            This dialog has custom styling applied to the backdrop and content.
          </Dialog.Description>
          <div className="mt-4 p-4 bg-white/50 rounded-lg">
            <p className="text-sm text-purple-800">
              You can customize the dialog's appearance using Tailwind classes.
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  ),
};
