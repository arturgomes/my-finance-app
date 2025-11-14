import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Select } from '@my-billings/ui';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { TIPO_RENDIMENTO_OPTIONS } from '../constants/investment-options';
import { useRegistrarRendimento } from '../hooks/useInvestments';

const rendimentoSchema = z.object({
  data: z.string().min(1, 'Data obrigatória'),
  valor: z.number().min(0.01, 'Valor mínimo R$ 0,01'),
  tipo: z.enum(['juros', 'dividendos', 'valorizacao', 'aluguel', 'outro']),
});

type RendimentoFormData = z.infer<typeof rendimentoSchema>;

type RendimentoFormProps = {
  investmentId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function RendimentoForm({ investmentId, onSuccess, onCancel }: RendimentoFormProps) {
  const mutation = useRegistrarRendimento();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RendimentoFormData>({
    resolver: zodResolver(rendimentoSchema),
    defaultValues: {
      data: new Date().toISOString().split('T')[0],
      tipo: 'juros',
    },
  });

  const isLoading = mutation.isPending;
  const hasError = mutation.isError;

  const onFormSubmit = async (data: RendimentoFormData) => {
    try {
      await mutation.mutateAsync({
        id: investmentId,
        data: {
          data: data.data,
          valor: data.valor,
          tipo: data.tipo,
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
        <Input.Label>Data do Rendimento</Input.Label>
        <Input.Field type="date" {...register('data')} disabled={isLoading} />
        {errors.data && <Input.Error>{errors.data.message}</Input.Error>}
      </Input.Root>

      <Input.Root>
        <Input.Label>Valor do Rendimento (R$)</Input.Label>
        <Input.Field
          type="number"
          step="0.01"
          {...register('valor', { valueAsNumber: true })}
          placeholder="0.00"
          disabled={isLoading}
        />
        {errors.valor && <Input.Error>{errors.valor.message}</Input.Error>}
      </Input.Root>

      <Select.Root {...register('tipo')} disabled={isLoading}>
        <Select.Label>Tipo de Rendimento</Select.Label>
        <Select.Trigger>
          {TIPO_RENDIMENTO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select.Trigger>
        {errors.tipo && <Input.Error>{errors.tipo.message}</Input.Error>}
      </Select.Root>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          Registrar Rendimento
        </Button>
      </div>

      {hasError && (
        <p className="text-red-600 text-sm">
          Erro ao registrar rendimento. Verifique os dados e tente novamente.
        </p>
      )}
    </form>
  );
}
