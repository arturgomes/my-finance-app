import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useCreateBudget, useUpdateBudget } from '../hooks/useBudgets';

type Orcamento = {
  _id: string;
  categoriaId: string;
  mes: number;
  ano: number;
  limite: number;
};

type BudgetFormProps = {
  budget?: Orcamento;
  onSuccess?: () => void;
  onCancel?: () => void;
};

type FormData = {
  categoriaId: string;
  mes: string;
  ano: string;
  limite: string;
};

const getInitialFormData = (budget?: Orcamento): FormData => {
  const now = new Date();
  return {
    categoriaId: budget?.categoriaId || '',
    mes: budget?.mes?.toString() || (now.getMonth() + 1).toString(),
    ano: budget?.ano?.toString() || now.getFullYear().toString(),
    limite: budget?.limite?.toString() || '',
  };
};

type BudgetFieldsProps = {
  formData: FormData;
  onChange: (field: keyof FormData, value: string) => void;
  categoriasAtivas: Array<{ _id: string; nome: string }>;
  isEdit: boolean;
};

const BudgetFields = ({ formData, onChange, categoriasAtivas, isEdit }: BudgetFieldsProps) => (
  <>
    <Select
      label="Categoria"
      value={formData.categoriaId}
      onChange={(e) => onChange('categoriaId', e.target.value)}
      required
      disabled={isEdit}
    >
      <option value="">Selecione uma categoria</option>
      {categoriasAtivas.map((categoria) => (
        <option key={categoria._id} value={categoria._id}>
          {categoria.nome}
        </option>
      ))}
    </Select>

    <div className="grid grid-cols-2 gap-4">
      <Select
        label="Mês"
        value={formData.mes}
        onChange={(e) => onChange('mes', e.target.value)}
        required
        disabled={isEdit}
      >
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

      <Input
        label="Ano"
        type="number"
        value={formData.ano}
        onChange={(e) => onChange('ano', e.target.value)}
        placeholder="2025"
        min="2000"
        max="2100"
        required
        disabled={isEdit}
      />
    </div>

    <Input
      label="Limite Mensal (R$)"
      type="number"
      value={formData.limite}
      onChange={(e) => onChange('limite', e.target.value)}
      placeholder="0.00"
      step="0.01"
      min="0"
      required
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
      {isEdit ? 'Atualizar' : 'Criar'} Orçamento
    </Button>
  </div>
);

export const BudgetForm = ({ budget, onSuccess, onCancel }: BudgetFormProps) => {
  const toast = useToast();
  const { data: categoriasData } = useCategorias();
  const [formData, setFormData] = useState(() => getInitialFormData(budget));

  const createMutation = useCreateBudget();
  const updateMutation = useUpdateBudget();

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const categoriasAtivas = categoriasData?.data?.filter((c) => c.ativo) || [];

  const handleFieldChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (budget) {
        await updateMutation.mutateAsync({
          id: budget._id,
          data: {
            limite: Number(formData.limite),
          },
        });
        toast.success({
          title: 'Orçamento atualizado!',
          description: 'O orçamento foi atualizado com sucesso.',
        });
      } else {
        await createMutation.mutateAsync({
          categoriaId: formData.categoriaId,
          mes: Number(formData.mes),
          ano: Number(formData.ano),
          limite: Number(formData.limite),
        });
        toast.success({
          title: 'Orçamento criado!',
          description: 'O orçamento foi criado com sucesso.',
        });
      }
      onSuccess?.();
    } catch (error) {
      toast.error({
        title: 'Erro ao salvar orçamento',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <BudgetFields
        formData={formData}
        onChange={handleFieldChange}
        categoriasAtivas={categoriasAtivas}
        isEdit={!!budget}
      />

      <FormActions onCancel={onCancel} isLoading={isLoading} isEdit={!!budget} />
    </form>
  );
};
