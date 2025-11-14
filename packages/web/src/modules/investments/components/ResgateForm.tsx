import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Select } from '@my-billings/ui';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/useToast';
import { useContas } from '../../contas/hooks/useContas';
import { useRegistrarResgate } from '../hooks/useInvestments';

const resgateSchema = z.object({
  dataResgate: z.string().min(1, 'Data obrigatória'),
  valorBruto: z.number().min(0.01, 'Valor mínimo R$ 0,01'),
  tipo: z.enum(['parcial', 'total']),
  contaId: z
    .string()
    .transform((val) => (val === '' ? undefined : val))
    .optional(),
});

type ResgateFormData = z.infer<typeof resgateSchema>;

type ResgateFormProps = {
  investmentId: string;
  valorAtual: number;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function ResgateForm({ investmentId, valorAtual, onSuccess, onCancel }: ResgateFormProps) {
  const { data: contasData } = useContas();
  const mutation = useRegistrarResgate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResgateFormData>({
    resolver: zodResolver(resgateSchema),
    defaultValues: {
      dataResgate: new Date().toISOString().split('T')[0],
      tipo: 'parcial',
      contaId: '',
    },
  });

  const isLoading = mutation.isPending;
  const contasAtivas = contasData?.data?.filter((c) => c.ativo) || [];

  const onFormSubmit = async (data: ResgateFormData) => {
    if (data.valorBruto > valorAtual) {
      toast.warning({
        title: 'Valor inválido',
        description: `O valor do resgate não pode ser maior que o valor atual (R$ ${valorAtual.toFixed(2)})`,
      });
      return;
    }

    if (data.tipo === 'total' && data.valorBruto !== valorAtual) {
      toast.warning({
        title: 'Valor incorreto',
        description: `Para resgate total, o valor deve ser igual ao valor atual (R$ ${valorAtual.toFixed(2)})`,
      });
      return;
    }

    try {
      await mutation.mutateAsync({
        id: investmentId,
        data: {
          dataResgate: data.dataResgate,
          valorBruto: data.valorBruto,
          tipo: data.tipo,
          contaId: data.contaId,
        },
      });
      toast.success({
        title: 'Resgate registrado!',
        description: 'O resgate foi registrado com sucesso.',
      });
      onSuccess?.();
    } catch (error) {
      toast.error({
        title: 'Erro ao registrar resgate',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="bg-blue-50 p-3 rounded-md text-sm text-blue-800">
        Valor atual do investimento: R$ {valorAtual.toFixed(2)}
      </div>

      <Input.Root>
        <Input.Label>Data do Resgate</Input.Label>
        <Input.Field type="date" {...register('dataResgate')} disabled={isLoading} />
        {errors.dataResgate && <Input.Error>{errors.dataResgate.message}</Input.Error>}
      </Input.Root>

      <Select.Root {...register('tipo')} disabled={isLoading}>
        <Select.Label>Tipo de Resgate</Select.Label>
        <Select.Trigger>
          <option value="parcial">Parcial</option>
          <option value="total">Total</option>
        </Select.Trigger>
        {errors.tipo && <Input.Error>{errors.tipo.message}</Input.Error>}
      </Select.Root>

      <Input.Root>
        <Input.Label>Valor Bruto do Resgate (R$)</Input.Label>
        <Input.Field
          type="number"
          step="0.01"
          {...register('valorBruto', { valueAsNumber: true })}
          placeholder="0.00"
          disabled={isLoading}
        />
        {errors.valorBruto && <Input.Error>{errors.valorBruto.message}</Input.Error>}
      </Input.Root>

      <Select.Root {...register('contaId')} disabled={isLoading}>
        <Select.Label>Conta de Destino (opcional)</Select.Label>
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
          Registrar Resgate
        </Button>
      </div>
    </form>
  );
}
