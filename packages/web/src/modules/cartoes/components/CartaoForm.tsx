import type { BandeiraCartao, TipoCartao } from '@my-billings/shared';
import { Input, Select } from '@my-billings/ui';
import { useEffect, useId } from 'react';
import { useForm } from 'react-hook-form';

import { useCreateCartao, useUpdateCartao } from '../hooks/useCartoes';

type CartaoFormData = {
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento: string;
  diaFechamento: string;
  limite: string;
  ativo: boolean;
};

type CartaoFormProps = {
  cartao?: {
    _id: string;
    nome: string;
    tipo: TipoCartao;
    bandeira: BandeiraCartao;
    ultimosDigitos: string;
    diaVencimento?: number;
    diaFechamento?: number;
    limite?: number;
    ativo: boolean;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
  formId?: string;
  hideButtons?: boolean;
};

const TIPO_OPTIONS: Array<{ label: string; value: string }> = [
  { label: 'Crédito', value: 'credito' },
  { label: 'Débito', value: 'debito' },
  { label: 'Crédito e Débito', value: 'credito_debito' },
];

const BANDEIRA_OPTIONS: Array<{ label: string; value: string }> = [
  { label: 'Visa', value: 'visa' },
  { label: 'Mastercard', value: 'mastercard' },
  { label: 'Elo', value: 'elo' },
  { label: 'American Express', value: 'amex' },
  { label: 'Hipercard', value: 'hipercard' },
  { label: 'Outro', value: 'outro' },
];

const parseOptionalNumber = (value: string) => (value ? Number(value) : undefined);

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: Form components inherently have conditional rendering logic
export function CartaoForm({
  cartao,
  onSuccess,
  onCancel: _onCancel,
  formId,
  hideButtons: _hideButtons,
}: CartaoFormProps) {
  const baseId = useId();
  const createMutation = useCreateCartao();
  const updateMutation = useUpdateCartao();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors: _errors },
  } = useForm<CartaoFormData>({
    defaultValues: {
      nome: cartao?.nome || '',
      tipo: cartao?.tipo || 'credito',
      bandeira: cartao?.bandeira || 'visa',
      ultimosDigitos: cartao?.ultimosDigitos || '',
      diaVencimento: cartao?.diaVencimento?.toString() || '',
      diaFechamento: cartao?.diaFechamento?.toString() || '',
      limite: cartao?.limite?.toString() || '',
      ativo: cartao?.ativo ?? true,
    },
  });

  const tipo = watch('tipo');
  const bandeira = watch('bandeira');
  const isCredit = tipo !== 'debito';
  const hasError = createMutation.isError || updateMutation.isError;

  // Sync with external cartao updates
  useEffect(() => {
    if (cartao) {
      setValue('nome', cartao.nome);
      setValue('tipo', cartao.tipo);
      setValue('bandeira', cartao.bandeira);
      setValue('ultimosDigitos', cartao.ultimosDigitos);
      setValue('diaVencimento', cartao.diaVencimento?.toString() || '');
      setValue('diaFechamento', cartao.diaFechamento?.toString() || '');
      setValue('limite', cartao.limite?.toString() || '');
      setValue('ativo', cartao.ativo);
    }
  }, [cartao, setValue]);

  const onSubmit = async (data: CartaoFormData) => {
    const payload = {
      nome: data.nome,
      tipo: data.tipo,
      bandeira: data.bandeira,
      ultimosDigitos: data.ultimosDigitos,
      diaVencimento: parseOptionalNumber(data.diaVencimento),
      diaFechamento: parseOptionalNumber(data.diaFechamento),
      limite: parseOptionalNumber(data.limite),
      ativo: data.ativo,
    };

    try {
      if (cartao) {
        await updateMutation.mutateAsync({ id: cartao._id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onSuccess?.();
    } catch (_error) {
      // Error is handled by mutation state
    }
  };

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Input.Label htmlFor={`${baseId}-nome`}>Nome do Cartão</Input.Label>
        <Input.Root>
          <Input.Field
            id={`${baseId}-nome`}
            {...register('nome', { required: true })}
            placeholder="Ex: Cartão Nubank"
          />
        </Input.Root>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Select.Root
            items={TIPO_OPTIONS}
            value={tipo ? [tipo] : []}
            onValueChange={(details) => {
              const value = details.value[0];
              if (value) {
                setValue('tipo', value as TipoCartao);
              }
            }}
          >
            <Select.Label>Tipo</Select.Label>
            <Select.HiddenSelect />
            <Select.Trigger placeholder="Selecione o tipo" />
            <Select.Content>
              {TIPO_OPTIONS.map((option) => (
                <Select.Item key={option.value} item={option}>
                  {option.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </div>

        <div>
          <Select.Root
            items={BANDEIRA_OPTIONS}
            value={bandeira ? [bandeira] : []}
            onValueChange={(details) => {
              const value = details.value[0];
              if (value) {
                setValue('bandeira', value as BandeiraCartao);
              }
            }}
          >
            <Select.Label>Bandeira</Select.Label>
            <Select.HiddenSelect />
            <Select.Trigger placeholder="Selecione a bandeira" />
            <Select.Content>
              {BANDEIRA_OPTIONS.map((option) => (
                <Select.Item key={option.value} item={option}>
                  {option.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </div>
      </div>

      <div>
        <Input.Label htmlFor={`${baseId}-ultimosDigitos`}>Últimos 4 Dígitos</Input.Label>
        <Input.Root>
          <Input.Field
            id={`${baseId}-ultimosDigitos`}
            {...register('ultimosDigitos', {
              required: true,
              maxLength: 4,
              pattern: /\d{4}/,
            })}
            placeholder="1234"
            maxLength={4}
          />
        </Input.Root>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Input.Label htmlFor={`${baseId}-diaFechamento`}>Dia de Fechamento</Input.Label>
          <Input.Root>
            <Input.Field
              id={`${baseId}-diaFechamento`}
              type="number"
              {...register('diaFechamento', { min: 1, max: 31 })}
              placeholder="1-31"
              min={1}
              max={31}
            />
          </Input.Root>
        </div>

        <div>
          <Input.Label htmlFor={`${baseId}-diaVencimento`}>Dia de Vencimento</Input.Label>
          <Input.Root>
            <Input.Field
              id={`${baseId}-diaVencimento`}
              type="number"
              {...register('diaVencimento', { min: 1, max: 31 })}
              placeholder="1-31"
              min={1}
              max={31}
            />
          </Input.Root>
        </div>
      </div>

      {isCredit && (
        <div>
          <Input.Label htmlFor={`${baseId}-limite`}>Limite</Input.Label>
          <Input.Root>
            <Input.Field
              id={`${baseId}-limite`}
              type="number"
              {...register('limite', { min: 0 })}
              placeholder="0.00"
              min={0}
              step="0.01"
            />
          </Input.Root>
        </div>
      )}

      {cartao && (
        <div className="flex gap-2 items-center">
          <input type="checkbox" id={`${baseId}-ativo`} {...register('ativo')} />
          <label htmlFor={`${baseId}-ativo`}>Cartão ativo</label>
        </div>
      )}

      {hasError && (
        <p className="text-sm text-red-600">
          Erro ao salvar cartão. Verifique os dados e tente novamente.
        </p>
      )}
    </form>
  );
}
