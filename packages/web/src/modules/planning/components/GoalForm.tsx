import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useCreateGoal, useUpdateGoal } from '../hooks/useGoals';

type Meta = {
  _id: string;
  descricao: string;
  valorAlvo: number;
  dataInicio: string;
  dataAlvo: string;
  categoriaId?: string;
  observacoes?: string;
  status: 'em_andamento' | 'concluida' | 'cancelada';
};

type GoalFormProps = {
  goal?: Meta;
  onSuccess?: () => void;
  onCancel?: () => void;
};

type FormData = {
  descricao: string;
  valorAlvo: string;
  dataInicio: string;
  dataAlvo: string;
  categoriaId: string;
  observacoes: string;
  status: 'em_andamento' | 'concluida' | 'cancelada';
};

const getInitialFormData = (goal?: Meta): FormData => ({
  descricao: goal?.descricao || '',
  valorAlvo: goal?.valorAlvo?.toString() || '',
  dataInicio: goal?.dataInicio
    ? new Date(goal.dataInicio).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0],
  dataAlvo: goal?.dataAlvo ? new Date(goal.dataAlvo).toISOString().split('T')[0] : '',
  categoriaId: goal?.categoriaId || '',
  observacoes: goal?.observacoes || '',
  status: goal?.status || 'em_andamento',
});

type GoalFieldsProps = {
  formData: FormData;
  onChange: (field: keyof FormData, value: string) => void;
  categoriasAtivas: Array<{ _id: string; nome: string }>;
  isEdit: boolean;
};

const GoalFields = ({ formData, onChange, categoriasAtivas, isEdit }: GoalFieldsProps) => (
  <>
    <Input
      label="Descrição"
      value={formData.descricao}
      onChange={(e) => onChange('descricao', e.target.value)}
      placeholder="Ex: Viagem para Europa"
      required
      minLength={2}
      maxLength={200}
    />

    <Input
      label="Valor Alvo (R$)"
      type="number"
      value={formData.valorAlvo}
      onChange={(e) => onChange('valorAlvo', e.target.value)}
      placeholder="0.00"
      step="0.01"
      min="0.01"
      required
      disabled={isEdit}
    />

    <div className="grid grid-cols-2 gap-4">
      <Input
        label="Data de Início"
        type="date"
        value={formData.dataInicio}
        onChange={(e) => onChange('dataInicio', e.target.value)}
        required
        disabled={isEdit}
      />

      <Input
        label="Data Alvo"
        type="date"
        value={formData.dataAlvo}
        onChange={(e) => onChange('dataAlvo', e.target.value)}
        required
      />
    </div>

    <Select
      label="Categoria (opcional)"
      value={formData.categoriaId}
      onChange={(e) => onChange('categoriaId', e.target.value)}
    >
      <option value="">Nenhuma</option>
      {categoriasAtivas.map((categoria) => (
        <option key={categoria._id} value={categoria._id}>
          {categoria.nome}
        </option>
      ))}
    </Select>

    {isEdit && (
      <Select
        label="Status"
        value={formData.status}
        onChange={(e) => onChange('status', e.target.value)}
        required
      >
        <option value="em_andamento">Em Andamento</option>
        <option value="concluida">Concluída</option>
        <option value="cancelada">Cancelada</option>
      </Select>
    )}

    <Textarea
      label="Observações"
      value={formData.observacoes}
      onChange={(e) => onChange('observacoes', e.target.value)}
      placeholder="Informações adicionais sobre a meta..."
      rows={3}
      maxLength={500}
    />
  </>
);

type FormActionsProps = {
  onCancel?: () => void;
  isLoading: boolean;
  isEdit: boolean;
};

const FormActions = ({ onCancel, isLoading, isEdit }: FormActionsProps) => (
  <div className="flex gap-2 justify-end">
    {onCancel && (
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancelar
      </Button>
    )}
    <Button type="submit" disabled={isLoading}>
      {isEdit ? 'Atualizar' : 'Criar'} Meta
    </Button>
  </div>
);

export const GoalForm = ({ goal, onSuccess, onCancel }: GoalFormProps) => {
  const toast = useToast();
  const { data: categoriasData } = useCategorias();
  const [formData, setFormData] = useState(() => getInitialFormData(goal));

  const createMutation = useCreateGoal();
  const updateMutation = useUpdateGoal();

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const categoriasAtivas = categoriasData?.data?.filter((c) => c.ativo) || [];

  const handleFieldChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateDates = (): boolean => {
    if (formData.dataAlvo <= formData.dataInicio) {
      toast.warning({
        title: 'Data inválida',
        description: 'A data alvo deve ser posterior à data de início',
      });
      return false;
    }
    return true;
  };

  const updateGoal = async () => {
    await updateMutation.mutateAsync({
      id: goal?._id,
      data: {
        descricao: formData.descricao,
        dataAlvo: formData.dataAlvo,
        categoriaId: formData.categoriaId || undefined,
        observacoes: formData.observacoes || undefined,
        status: formData.status,
      },
    });
    toast.success({
      title: 'Meta atualizada!',
      description: 'A meta foi atualizada com sucesso.',
    });
  };

  const createGoal = async () => {
    await createMutation.mutateAsync({
      descricao: formData.descricao,
      valorAlvo: Number(formData.valorAlvo),
      dataInicio: formData.dataInicio,
      dataAlvo: formData.dataAlvo,
      categoriaId: formData.categoriaId || undefined,
      observacoes: formData.observacoes || undefined,
    });
    toast.success({
      title: 'Meta criada!',
      description: 'A meta foi criada com sucesso.',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateDates()) {
      return;
    }

    try {
      if (goal) {
        await updateGoal();
      } else {
        await createGoal();
      }
      onSuccess?.();
    } catch (error) {
      toast.error({
        title: 'Erro ao salvar meta',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <GoalFields
        formData={formData}
        onChange={handleFieldChange}
        categoriasAtivas={categoriasAtivas}
        isEdit={!!goal}
      />

      <FormActions onCancel={onCancel} isLoading={isLoading} isEdit={!!goal} />
    </form>
  );
};
