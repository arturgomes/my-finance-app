import { formatCurrency, type TipoConta } from '@my-billings/shared';
import { Button, Card, Sheet } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { useContas, useDeleteConta, useUpdateConta } from '../hooks/useContas';
import { ContaForm } from './ContaForm';

type Conta = {
  _id: string;
  nome: string;
  tipo: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  cor?: string;
  saldoInicial: number;
  saldoAtual: number;
  ativo: boolean;
};

const getTipoLabel = (tipo: TipoConta) => {
  const labels: Record<TipoConta, string> = {
    corrente: 'Conta Corrente',
    poupanca: 'Poupança',
    investimento: 'Investimento',
    dinheiro: 'Dinheiro',
    outro: 'Outro',
  };
  return labels[tipo];
};

type ContaListItemProps = {
  conta: Conta;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
};

const ContaListItem = ({ conta, onEdit, onDelete, isDeleting }: ContaListItemProps) => {
  return (
    <Card.Root variant="default" className={conta.ativo ? '' : 'opacity-50'}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {conta.cor && (
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: conta.cor }} />
            )}
            <h3 className="font-semibold text-lg">{conta.nome}</h3>
            {!conta.ativo && (
              <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">Inativa</span>
            )}
          </div>
        </div>
      </Card.Header>

      <Card.Content>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">{getTipoLabel(conta.tipo)}</p>
          {conta.banco && <p className="text-sm text-gray-600">{conta.banco}</p>}
          {conta.agencia && conta.numeroConta && (
            <p className="text-sm text-gray-600">
              Ag: {conta.agencia} • Conta: {conta.numeroConta}
            </p>
          )}
          <div className="pt-2">
            <p className="text-xs text-gray-500">Saldo Atual</p>
            <p className="text-2xl font-semibold">{formatCurrency(conta.saldoAtual)}</p>
          </div>
        </div>
      </Card.Content>

      <Card.Footer>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onEdit(conta._id)}>
            Editar
          </Button>
          <Button variant="danger" onClick={() => onDelete(conta._id)} disabled={isDeleting}>
            Deletar
          </Button>
        </div>
      </Card.Footer>
    </Card.Root>
  );
};

export const ContaList = () => {
  const { data: contas, isLoading, error } = useContas();
  const deleteMutation = useDeleteConta();
  const updateMutation = useUpdateConta();
  const [editingConta, setEditingConta] = useState<Conta | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const toast = useToast();

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja deletar esta conta?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Conta deletada!',
        description: 'A conta foi deletada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar conta',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  const handleEditClick = (id: string) => {
    const conta = contas?.find((c) => c._id === id);
    if (conta) {
      setEditingConta(conta);
      setIsSheetOpen(true);
    }
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setEditingConta(null);
  };

  const handleSheetOpenChange = (details: { open: boolean }) => {
    setIsSheetOpen(details.open);
    if (!details.open) {
      setEditingConta(null);
    }
  };

  if (isLoading) {
    return <p>Carregando contas...</p>;
  }

  if (error) {
    return <p className="text-red-600">Erro ao carregar contas.</p>;
  }

  const saldoTotal =
    contas?.reduce((acc, conta) => acc + (conta.ativo ? conta.saldoAtual : 0), 0) || 0;

  return (
    <>
      <div className="space-y-4">
        {saldoTotal !== 0 && (
          <Card.Root variant="elevated" className="bg-gradient-to-br from-blue-50 to-indigo-50">
            <Card.Content>
              <p className="text-sm text-gray-600">Saldo Total</p>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(saldoTotal)}</p>
            </Card.Content>
          </Card.Root>
        )}

        {!contas || contas.length === 0 ? (
          <p className="text-gray-500">Nenhuma conta cadastrada.</p>
        ) : (
          <div className="grid gap-4">
            {contas.map((conta) => (
              <ContaListItem
                key={conta._id}
                conta={conta}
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
              <Sheet.Title>Editar Conta</Sheet.Title>
              <Sheet.Description>Atualize as informações da conta</Sheet.Description>
            </Sheet.Header>

            <Sheet.Body>
              {editingConta && (
                <ContaForm
                  conta={editingConta}
                  formId="edit-conta-form"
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
              <Button type="submit" form="edit-conta-form" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Atualizando...' : 'Atualizar Conta'}
              </Button>
            </Sheet.Footer>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>
    </>
  );
};
