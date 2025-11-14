import { Button } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Sheet } from '@/shared/components/layout/Sheet';
import { Select } from '@/shared/components/ui/Select';
import { useDeleteGoal, useGoalProgress, useGoals } from '../hooks/useGoals';
import { GoalCard } from './GoalCard';
import { GoalForm } from './GoalForm';

type MetaStatus = 'em_andamento' | 'concluida' | 'cancelada';

type Meta = {
  _id: string;
  descricao: string;
  valorAlvo: number;
  valorAtual: number;
  dataInicio: string;
  dataAlvo: string;
  dataConclusao?: string;
  status: MetaStatus;
  categoriaId?: string;
};

export const GoalList = () => {
  const [statusFilter, setStatusFilter] = useState<MetaStatus | ''>('em_andamento');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Meta | undefined>();
  const toast = useToast();

  const { data: goalsData, isLoading } = useGoals(
    statusFilter ? { status: statusFilter as MetaStatus } : undefined
  );
  const deleteMutation = useDeleteGoal();

  const goals = goalsData?.goals || [];

  const handleEdit = (goal: Meta) => {
    setEditingGoal(goal);
    setIsSheetOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta meta?')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Meta deletada!',
        description: 'A meta foi deletada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar meta',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  const handleSuccess = () => {
    setIsSheetOpen(false);
    setEditingGoal(undefined);
  };

  const handleNewGoal = () => {
    setEditingGoal(undefined);
    setIsSheetOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">Carregando metas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as MetaStatus | '')}
        >
          <option value="">Todas</option>
          <option value="em_andamento">Em Andamento</option>
          <option value="concluida">Concluídas</option>
          <option value="cancelada">Canceladas</option>
        </Select>

        <Button onClick={handleNewGoal}>
          <Plus className="mr-2 w-6 h-6" />
          Nova Meta
        </Button>
      </div>

      {goals.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-gray-500">Nenhuma meta cadastrada</p>
          <Button onClick={handleNewGoal} variant="secondary" className="mt-4">
            Criar primeira meta
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => (
            <GoalCardWithProgress
              key={goal._id}
              goal={goal}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Sheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title={editingGoal ? 'Editar Meta' : 'Nova Meta'}
      >
        <GoalForm
          goal={editingGoal}
          onSuccess={handleSuccess}
          onCancel={() => setIsSheetOpen(false)}
        />
      </Sheet>
    </div>
  );
};

type GoalCardWithProgressProps = {
  goal: Meta;
  onEdit: (goal: Meta) => void;
  onDelete: (id: string) => void;
};

const GoalCardWithProgress = ({ goal, onEdit, onDelete }: GoalCardWithProgressProps) => {
  const { data: progress, isLoading, isError } = useGoalProgress(goal._id);

  if (isLoading) {
    return (
      <div className="p-4 bg-white rounded-lg border">
        <div className="space-y-3 animate-pulse">
          <div className="w-3/4 h-4 bg-gray-200 rounded" />
          <div className="h-2 bg-gray-200 rounded" />
          <div className="w-1/2 h-4 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (isError || !progress) {
    return (
      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
        <p className="text-sm text-red-600">Erro ao carregar progresso da meta</p>
        <p className="mt-1 text-xs text-gray-600">{goal.descricao}</p>
      </div>
    );
  }

  return <GoalCard meta={goal} progresso={progress} onEdit={onEdit} onDelete={onDelete} />;
};
