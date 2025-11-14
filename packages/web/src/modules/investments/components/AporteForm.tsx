import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Select } from '@my-billings/ui';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useContas } from '../../contas/hooks/useContas';
import { useRegistrarAporte } from '../hooks/useInvestments';

const aporteSchema = z.object({
  data: z.string().min(1, 'Data obrigatória'),
  valor: z.number().min(0.01, 'Valor mínimo R$ 0,01'),
  contaId: z
    .string()
    .transform((val) => (val === '' ? undefined : val))
    .optional(),
});

type AporteFormData = z.infer<typeof aporteSchema>;

type AporteFormProps = {
  investmentId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function AporteForm({ investmentId, onSuccess, onCancel }: AporteFormProps) {
  const { data: contasData } = useContas();
  const mutation = useRegistrarAporte();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AporteFormData>({
    resolver: zodResolver(aporteSchema),
    defaultValues: {
      data: new Date().toISOString().split('T')[0],
      contaId: '',
    },
  });

  const isLoading = mutation.isPending;
  const hasError = mutation.isError;
  const contasAtivas = contasData?.data?.filter((c) => c.ativo) || [];

  const onFormSubmit = async (data: AporteFormData) => {
    try {
      await mutation.mutateAsync({
        id: investmentId,
        data: {
          data: data.data,
          valor: data.valor,
          contaId: data.contaId,
        },
      });
      onSuccess?.();
    } catch (_error) {
      // Error is handled by mutation state
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <Input.Root>
        <Input.Label>Data do Aporte</Input.Label>
        <Input.Field type="date" {...register('data')} disabled={isLoading} />
        {errors.data && <Input.Error>{errors.data.message}</Input.Error>}
      </Input.Root>

      <Input.Root>
        <Input.Label>Valor do Aporte (R$)</Input.Label>
        <Input.Field
          type="number"
          step="0.01"
          {...register('valor', { valueAsNumber: true })}
          placeholder="0.00"
          disabled={isLoading}
        />
        {errors.valor && <Input.Error>{errors.valor.message}</Input.Error>}
      </Input.Root>

      <Select.Root {...register('contaId')} disabled={isLoading}>
        <Select.Label>Conta de Origem (opcional)</Select.Label>
        <Select.Trigger>
          <option value="">Nenhuma</option>
          {contasAtivas.map((conta) => (
            <option key={conta._id} value={conta._id}>
              {conta.nome}
            </option>
          ))}
        </Select.Trigger>
        {errors.contaId && <Input.Error>{errors.contaId.message}</Input.Error>}
      </Select.Root>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          Registrar Aporte
        </Button>
      </div>

      {hasError && (
        <p className="text-red-600 text-sm">
          Erro ao registrar aporte. Verifique os dados e tente novamente.
        </p>
      )}
    </form>
  );
}
