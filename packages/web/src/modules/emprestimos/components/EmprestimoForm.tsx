import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useContas } from '../../contas/hooks/useContas';
import { type Emprestimo, useCreateEmprestimo, useUpdateEmprestimo } from '../hooks/useEmprestimos';

type EmprestimoFormProps = {
  emprestimo?: Emprestimo;
  onSuccess?: () => void;
  onCancel?: () => void;
};

type FormData = {
  descricao: string;
  valorTotal: string;
  taxaJuros: string;
  dataInicio: string;
  numeroParcelas: string;
  contaOrigemId: string;
  observacoes: string;
};

const getInitialFormData = (emprestimo?: Emprestimo): FormData => ({
  descricao: emprestimo?.descricao || '',
  valorTotal: emprestimo?.valorTotal?.toString() || '',
  taxaJuros: emprestimo?.taxaJuros?.toString() || '',
  dataInicio: emprestimo?.dataInicio
    ? new Date(emprestimo.dataInicio).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0],
  numeroParcelas: emprestimo?.numeroParcelas?.toString() || '',
  contaOrigemId: emprestimo?.contaOrigemId || '',
  observacoes: emprestimo?.observacoes || '',
});

type LoanFieldsProps = {
  formData: FormData;
  onChange: (field: keyof FormData, value: string) => void;
  contasAtivas: Array<{ _id: string; nome: string }>;
};

const LoanFields = ({ formData, onChange, contasAtivas }: LoanFieldsProps) => (
  <>
    <Input
      label="Valor Total"
      type="number"
      value={formData.valorTotal}
      onChange={(e) => onChange('valorTotal', e.target.value)}
      placeholder="0.00"
      step="0.01"
      min="0.01"
      required
    />

    <Input
      label="Taxa de Juros (% ao mês)"
      type="number"
      value={formData.taxaJuros}
      onChange={(e) => onChange('taxaJuros', e.target.value)}
      placeholder="1.5"
      step="0.01"
      min="0"
      max="100"
      required
    />

    <Input
      label="Data de Início"
      type="date"
      value={formData.dataInicio}
      onChange={(e) => onChange('dataInicio', e.target.value)}
      required
    />

    <Input
      label="Número de Parcelas"
      type="number"
      value={formData.numeroParcelas}
      onChange={(e) => onChange('numeroParcelas', e.target.value)}
      placeholder="12"
      min="1"
      max="360"
      required
    />

    <Select
      label="Conta de Origem (opcional)"
      value={formData.contaOrigemId}
      onChange={(e) => onChange('contaOrigemId', e.target.value)}
    >
      <option value="">Nenhuma</option>
      {contasAtivas.map((conta) => (
        <option key={conta._id} value={conta._id}>
          {conta.nome}
        </option>
      ))}
    </Select>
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
      {isEdit ? 'Atualizar' : 'Criar'} Empréstimo
    </Button>
  </div>
);

export const EmprestimoForm = ({ emprestimo, onSuccess, onCancel }: EmprestimoFormProps) => {
  const { data: contas } = useContas();
  const [formData, setFormData] = useState(() => getInitialFormData(emprestimo));

  const createMutation = useCreateEmprestimo();
  const updateMutation = useUpdateEmprestimo();

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const hasError = createMutation.isError || updateMutation.isError;
  const contasAtivas = contas?.filter((c) => c.ativo) || [];

  const handleFieldChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (emprestimo) {
        await updateMutation.mutateAsync({
          id: emprestimo._id,
          data: {
            descricao: formData.descricao,
            observacoes: formData.observacoes || undefined,
          },
        });
      } else {
        await createMutation.mutateAsync({
          descricao: formData.descricao,
          observacoes: formData.observacoes || undefined,
          valorTotal: Number(formData.valorTotal),
          taxaJuros: Number(formData.taxaJuros),
          dataInicio: formData.dataInicio,
          numeroParcelas: Number(formData.numeroParcelas),
          contaOrigemId: formData.contaOrigemId || undefined,
        });
      }
      onSuccess?.();
    } catch (_error) {
      // Error is handled by mutation state
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Descrição"
        value={formData.descricao}
        onChange={(e) => handleFieldChange('descricao', e.target.value)}
        placeholder="Ex: Empréstimo para reforma"
        required
        minLength={2}
        maxLength={200}
      />

      {!emprestimo && (
        <LoanFields formData={formData} onChange={handleFieldChange} contasAtivas={contasAtivas} />
      )}

      <Textarea
        label="Observações"
        value={formData.observacoes}
        onChange={(e) => handleFieldChange('observacoes', e.target.value)}
        placeholder="Informações adicionais sobre o empréstimo..."
        rows={3}
        maxLength={500}
      />

      <FormActions onCancel={onCancel} isLoading={isLoading} isEdit={!!emprestimo} />

      {hasError && (
        <p className="text-red-600 text-sm">
          Erro ao salvar empréstimo. Verifique os dados e tente novamente.
        </p>
      )}
    </form>
  );
};
