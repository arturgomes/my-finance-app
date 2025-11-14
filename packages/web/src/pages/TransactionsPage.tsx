import type {
  CreateTransacaoRequest,
  TransacaoFilters,
} from '@my-billings/shared/types/transacao.types';
import { Card, PageHeader } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import { TransactionForm } from '../modules/transactions/components/TransactionForm';
import { TransactionList } from '../modules/transactions/components/TransactionList';
import {
  useCancelarTransaction,
  useCreateTransaction,
  useDeleteTransaction,
  useEfetivarTransaction,
  useTransaction,
  useTransactions,
  useUpdateTransaction,
} from '../modules/transactions/hooks/useTransactions';
import { AppLayout } from '../shared/components/layout';
import { Sheet } from '../shared/components/layout/Sheet';

export function TransactionsPage() {
  const [filters, setFilters] = useState<TransacaoFilters>({ page: 1, limit: 25 });
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);

  const toast = useToast();
  const currentNav = useCurrentNavigation();
  const { data: transactionsData, isLoading } = useTransactions(filters, {
    keepPreviousData: true,
  });
  const { data: editingTransactionData } = useTransaction(editingTransactionId || '');
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();
  const efetivarMutation = useEfetivarTransaction();
  const cancelarMutation = useCancelarTransaction();

  const handleSubmit = async (data: CreateTransacaoRequest) => {
    try {
      if (editingTransactionId) {
        await updateMutation.mutateAsync({
          id: editingTransactionId,
          data: {
            descricao: data.descricao,
            valor: data.valor,
            data: data.data,
            categoriaId: data.categoriaId,
            tags: data.tags,
            observacoes: data.observacoes,
          },
        });
        toast.success({
          title: 'Transação atualizada!',
          description: 'A transação foi atualizada com sucesso.',
        });
      } else {
        await createMutation.mutateAsync(data);
        toast.success({
          title: 'Transação criada!',
          description: 'A transação foi criada com sucesso.',
        });
      }
      setIsSheetOpen(false);
      setEditingTransactionId(null);
    } catch (error) {
      toast.error({
        title: 'Erro ao salvar transação',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente deletar esta transação?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success({
        title: 'Transação deletada!',
        description: 'A transação foi deletada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar transação',
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    }
  };

  const handleEfetivar = async (id: string) => {
    try {
      await efetivarMutation.mutateAsync(id);
      toast.success({
        title: 'Transação efetivada!',
        description: 'A transação foi efetivada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao efetivar transação',
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    }
  };

  const handleCancelar = async (id: string) => {
    if (!confirm('Deseja realmente cancelar esta transação?')) {
      return;
    }

    try {
      await cancelarMutation.mutateAsync(id);
      toast.success({
        title: 'Transação cancelada!',
        description: 'A transação foi cancelada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao cancelar transação',
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    }
  };

  const handleEdit = (id: string) => {
    setEditingTransactionId(id);
    setIsSheetOpen(true);
  };

  const handleNewTransaction = () => {
    setEditingTransactionId(null);
    setIsSheetOpen(true);
  };

  const handleLimitReached = (message: string) => {
    toast.warning({
      title: 'Limite atingido',
      description: message,
    });
  };

  const formDefaultValues = editingTransactionData?.data
    ? {
        descricao: editingTransactionData.data.descricao,
        valor: editingTransactionData.data.valor,
        data: new Date(editingTransactionData.data.data).toISOString().split('T')[0],
        tipo: editingTransactionData.data.tipo,
        meioPagamento: editingTransactionData.data.meioPagamento,
        categoriaId: editingTransactionData.data.categoriaId,
        contaId: editingTransactionData.data.contaId,
        cartaoId: editingTransactionData.data.cartaoId,
        contaDestinoId: editingTransactionData.data.contaDestinoId,
        recorrente: editingTransactionData.data.recorrente,
        parcelada: editingTransactionData.data.parcelada,
        numeroParcelas: editingTransactionData.data.numeroParcelas,
        tags: editingTransactionData.data.tags,
        observacoes: editingTransactionData.data.observacoes,
      }
    : undefined;

  return (
    <AppLayout>
      <Sheet
        isOpen={isSheetOpen}
        onClose={() => {
          setIsSheetOpen(false);
          setEditingTransactionId(null);
        }}
        title={editingTransactionId ? 'Editar Transação' : 'Nova Transação'}
      >
        <TransactionForm
          onSubmit={handleSubmit}
          disabled={createMutation.isPending || updateMutation.isPending}
          defaultValues={formDefaultValues}
          isEditing={!!editingTransactionId}
        />
      </Sheet>

      <div className="space-y-6">
        <PageHeader>
          <Breadcrumbs />

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Transações'}</PageHeader.Title>
            <PageHeader.Action>
              <LimitGuardedButton
                resource="transactions"
                onClick={handleNewTransaction}
                onLimitReached={handleLimitReached}
              >
                <Plus className="w-4 h-4 mr-2" />
                Nova Transação
              </LimitGuardedButton>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        <Card.Root>
          <Card.Content>
            <TransactionList
              transactions={transactionsData?.data ?? []}
              pagination={transactionsData?.pagination}
              filters={filters}
              onFilterChange={setFilters}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onEfetivar={handleEfetivar}
              onCancelar={handleCancelar}
              isLoading={isLoading}
            />
          </Card.Content>
        </Card.Root>
      </div>
    </AppLayout>
  );
}
