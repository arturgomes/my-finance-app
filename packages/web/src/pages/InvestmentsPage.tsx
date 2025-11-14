import type {
  CreateInvestimentoRequest,
  Investimento,
  InvestimentoFilters,
} from '@my-billings/shared/types/investimento.types';
import { Card, PageHeader } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import { InvestmentForm } from '../modules/investments/components/InvestmentForm';
import { InvestmentList } from '../modules/investments/components/InvestmentList';
import {
  useCreateInvestment,
  useDeleteInvestment,
  useInvestments,
  useUpdateInvestment,
} from '../modules/investments/hooks/useInvestments';
import { AppLayout } from '../shared/components/layout';
import { Sheet } from '../shared/components/layout/Sheet';

export function InvestmentsPage() {
  const [filters, setFilters] = useState<InvestimentoFilters>({});
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState<Investimento | null>(null);

  const toast = useToast();
  const currentNav = useCurrentNavigation();
  const { data: investmentsData, isLoading } = useInvestments(filters);
  const createMutation = useCreateInvestment();
  const updateMutation = useUpdateInvestment();
  const deleteMutation = useDeleteInvestment();

  const handleSubmit = async (data: CreateInvestimentoRequest) => {
    try {
      if (editingInvestment) {
        await updateMutation.mutateAsync({
          id: editingInvestment.id,
          data,
        });
        toast.success({
          title: 'Investimento atualizado!',
          description: 'O investimento foi atualizado com sucesso.',
        });
      } else {
        await createMutation.mutateAsync(data);
        toast.success({
          title: 'Investimento criado!',
          description: 'O investimento foi criado com sucesso.',
        });
      }
      setIsSheetOpen(false);
      setEditingInvestment(null);
    } catch (error) {
      toast.error({
        title: 'Erro ao salvar investimento',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente deletar este investimento?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Investimento deletado!',
        description: 'O investimento foi deletado com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar investimento',
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    }
  };

  const handleEdit = (id: string) => {
    const investment = investmentsData?.data.find((inv) => inv.id === id);
    if (investment) {
      setEditingInvestment(investment);
      setIsSheetOpen(true);
    }
  };

  const handleNewInvestment = () => {
    setEditingInvestment(null);
    setIsSheetOpen(true);
  };

  const handleLimitReached = (message: string) => {
    toast.warning({
      title: 'Limite atingido',
      description: message,
    });
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setEditingInvestment(null);
  };

  return (
    <AppLayout>
      <Sheet
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        title={editingInvestment ? 'Editar Investimento' : 'Novo Investimento'}
      >
        <InvestmentForm
          onSubmit={handleSubmit}
          disabled={createMutation.isPending || updateMutation.isPending}
          defaultValues={editingInvestment || undefined}
        />
      </Sheet>

      <div className="space-y-6">
        <PageHeader>
          <Breadcrumbs />

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Investimentos'}</PageHeader.Title>
            <PageHeader.Action>
              <LimitGuardedButton
                resource="investments"
                onClick={handleNewInvestment}
                onLimitReached={handleLimitReached}
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Investimento
              </LimitGuardedButton>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        <Card.Root>
          <Card.Content>
            <InvestmentList
              investments={investmentsData?.data ?? []}
              filters={filters}
              onFilterChange={setFilters}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isLoading={isLoading}
            />
          </Card.Content>
        </Card.Root>
      </div>
    </AppLayout>
  );
}
