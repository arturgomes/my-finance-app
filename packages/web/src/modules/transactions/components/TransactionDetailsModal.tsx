import type { Transacao } from '@my-billings/shared/types/transacao.types';
import { Dialog, TransactionCard } from '@my-billings/ui';

type TransactionDetailsModalProps = {
  transaction: Transacao | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEfetivar?: (id: string) => void;
  onCancelar?: (id: string) => void;
};

export function TransactionDetailsModal({
  transaction,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onEfetivar,
  onCancelar,
}: TransactionDetailsModalProps) {
  if (!transaction) {
    return null;
  }

  const handleEdit = (id: string) => {
    onOpenChange(false);
    onEdit?.(id);
  };

  const handleDelete = (id: string) => {
    onOpenChange(false);
    onDelete?.(id);
  };

  const handleEfetivar = (id: string) => {
    onOpenChange(false);
    onEfetivar?.(id);
  };

  const handleCancelar = (id: string) => {
    onOpenChange(false);
    onCancelar?.(id);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        onOpenChange(details.open);
      }}
    >
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger className="absolute top-2 right-2 z-50 p-1 bg-white rounded-full shadow-sm hover:shadow-md" />

          <TransactionCard.Root transaction={transaction} className="p-0 border-0 shadow-none">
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
                onEdit={handleEdit}
                onDelete={handleDelete}
                onEfetivar={handleEfetivar}
                onCancelar={handleCancelar}
              />
            </TransactionCard.Footer>
          </TransactionCard.Root>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
