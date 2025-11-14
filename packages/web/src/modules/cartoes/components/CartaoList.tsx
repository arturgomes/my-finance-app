import type { Cartao } from '@my-billings/ui';
import { Button, CartaoCard, Sheet } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { useCartoes, useDeleteCartao, useFaturaCartao, useUpdateCartao } from '../hooks/useCartoes';
import { CartaoForm } from './CartaoForm';

type CartaoListItemProps = {
  cartao: Cartao;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
};

const CartaoListItem = ({ cartao, onEdit, onDelete, isDeleting }: CartaoListItemProps) => {
  const { data: faturaData } = useFaturaCartao(cartao._id);

  return (
    <CartaoCard.Root cartao={cartao} faturaData={faturaData}>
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
        <CartaoCard.Actions onEdit={onEdit} onDelete={onDelete} isDeleting={isDeleting} />
      </CartaoCard.Footer>
    </CartaoCard.Root>
  );
};

export const CartaoList = () => {
  const { data: cartoes, isLoading, error } = useCartoes();
  const deleteMutation = useDeleteCartao();
  const [editingCartao, setEditingCartao] = useState<Cartao | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const updateMutation = useUpdateCartao();
  const toast = useToast();

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja deletar este cartão?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Cartão deletado!',
        description: 'O cartão foi deletado com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar cartão',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  const handleEditClick = (id: string) => {
    const cartao = cartoes?.find((c) => c._id === id);
    if (cartao) {
      setEditingCartao(cartao);
      setIsSheetOpen(true);
    }
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setEditingCartao(null);
  };

  const handleSheetOpenChange = (details: { open: boolean }) => {
    setIsSheetOpen(details.open);
    if (!details.open) {
      setEditingCartao(null);
    }
  };

  if (isLoading) {
    return <p>Carregando cartões...</p>;
  }

  if (error) {
    return <p className="text-red-600">Erro ao carregar cartões.</p>;
  }

  return (
    <>
      <div className="space-y-4">
        {!cartoes || cartoes.length === 0 ? (
          <p className="text-gray-500">Nenhum cartão cadastrado.</p>
        ) : (
          <div className="space-y-2">
            {cartoes.map((cartao) => (
              <CartaoListItem
                key={cartao._id}
                cartao={cartao}
                onEdit={handleEditClick}
                onDelete={handleDelete}
                isDeleting={deleteMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>

      <Sheet.Root open={isSheetOpen} onOpenChange={handleSheetOpenChange}>
        <Sheet.Portal>
          <Sheet.Overlay />
          <Sheet.Content side="right" className="w-[400px] sm:w-[540px]">
            <Sheet.Close />
            <Sheet.Header>
              <Sheet.Title>Editar Cartão</Sheet.Title>
              <Sheet.Description>Atualize as informações do cartão</Sheet.Description>
            </Sheet.Header>

            <Sheet.Body>
              {editingCartao && (
                <CartaoForm
                  cartao={editingCartao}
                  formId="edit-cartao-form"
                  onSuccess={handleCloseSheet}
                  hideButtons
                />
              )}
            </Sheet.Body>

            <Sheet.Footer>
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseSheet}
                disabled={updateMutation.isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" form="edit-cartao-form" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Atualizando...' : 'Atualizar Cartão'}
              </Button>
            </Sheet.Footer>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>
    </>
  );
};
