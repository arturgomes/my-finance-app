import type { Budget } from '@my-billings/ui';
import { BudgetCard, Button } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Sheet } from '@/shared/components/layout/Sheet';
import { Select } from '@/shared/components/ui/Select';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useBudgetConsumption, useBudgets, useDeleteBudget } from '../hooks/useBudgets';
import { BudgetForm } from './BudgetForm';

type Orcamento = {
  _id: string;
  categoriaId: string;
  mes: number;
  ano: number;
  limite: number;
};

export const BudgetList = () => {
  const now = new Date();
  const [mes, setMes] = useState((now.getMonth() + 1).toString());
  const [ano, setAno] = useState(now.getFullYear().toString());
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Orcamento | undefined>();
  const toast = useToast();

  const { data: budgetsData, isLoading } = useBudgets({
    mes: Number(mes),
    ano: Number(ano),
  });
  const { data: categoriasData } = useCategorias();
  const deleteMutation = useDeleteBudget();

  const budgets = budgetsData?.budgets || [];
  const categorias = categoriasData?.data || [];

  const handleEdit = (budget: Orcamento) => {
    setEditingBudget(budget);
    setIsSheetOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este orçamento?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Orçamento deletado!',
        description: 'O orçamento foi deletado com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar orçamento',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  const handleSuccess = () => {
    setIsSheetOpen(false);
    setEditingBudget(undefined);
  };

  const handleNewBudget = () => {
    setEditingBudget(undefined);
    setIsSheetOpen(true);
  };

  const getCategoryName = (categoriaId: string) => {
    const categoria = categorias.find((c) => c._id === categoriaId);
    return categoria?.nome || 'Categoria não encontrada';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">Carregando orçamentos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <Select value={mes} onChange={(e) => setMes(e.target.value)}>
            <option value="1">Janeiro</option>
            <option value="2">Fevereiro</option>
            <option value="3">Março</option>
            <option value="4">Abril</option>
            <option value="5">Maio</option>
            <option value="6">Junho</option>
            <option value="7">Julho</option>
            <option value="8">Agosto</option>
            <option value="9">Setembro</option>
            <option value="10">Outubro</option>
            <option value="11">Novembro</option>
            <option value="12">Dezembro</option>
          </Select>

          <Select value={ano} onChange={(e) => setAno(e.target.value)}>
            {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </div>

        <Button onClick={handleNewBudget}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Orçamento
        </Button>
      </div>

      {budgets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Nenhum orçamento cadastrado para este período</p>
          <Button onClick={handleNewBudget} variant="secondary" className="mt-4">
            Criar primeiro orçamento
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((budget) => (
            <BudgetCardWithConsumption
              key={budget._id}
              budget={budget}
              categoriaNome={getCategoryName(budget.categoriaId)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Sheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title={editingBudget ? 'Editar Orçamento' : 'Novo Orçamento'}
      >
        <BudgetForm
          budget={editingBudget}
          onSuccess={handleSuccess}
          onCancel={() => setIsSheetOpen(false)}
        />
      </Sheet>
    </div>
  );
};

type BudgetCardWithConsumptionProps = {
  budget: Orcamento;
  categoriaNome: string;
  onEdit: (budget: Orcamento) => void;
  onDelete: (id: string) => void;
};

const BudgetCardWithConsumption = ({
  budget,
  categoriaNome,
  onEdit,
  onDelete,
}: BudgetCardWithConsumptionProps) => {
  const { data: consumption, isLoading, isError } = useBudgetConsumption(budget._id);

  if (isLoading) {
    return (
      <div className="border rounded-lg p-4 bg-white">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-2 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (isError || !consumption) {
    return (
      <div className="border rounded-lg p-4 bg-red-50 border-red-200">
        <p className="text-sm text-red-600">Erro ao carregar consumo do orçamento</p>
        <p className="text-xs text-gray-600 mt-1">{categoriaNome}</p>
      </div>
    );
  }

  // Map backend data to BudgetCard format
  const MESES = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];

  const budgetData: Budget = {
    id: budget._id,
    categoria: categoriaNome,
    limite: budget.limite,
    gasto: consumption.consumo,
    periodo: `${MESES[budget.mes - 1]} ${budget.ano}`,
    transacoes: undefined, // Not provided by backend
  };

  return (
    <BudgetCard.Root budget={budgetData}>
      <BudgetCard.Header>
        <BudgetCard.Category />
        <BudgetCard.StatusBadge />
      </BudgetCard.Header>

      <BudgetCard.Body>
        <BudgetCard.ProgressBar />
        <BudgetCard.Amounts />
        <BudgetCard.Period />
      </BudgetCard.Body>

      <BudgetCard.Footer>
        <BudgetCard.Actions onEdit={() => onEdit(budget)} onDelete={() => onDelete(budget._id)} />
      </BudgetCard.Footer>
    </BudgetCard.Root>
  );
};
