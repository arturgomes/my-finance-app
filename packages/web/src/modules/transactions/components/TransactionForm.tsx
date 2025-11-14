import { zodResolver } from '@hookform/resolvers/zod';
import type { CreateTransacaoRequest } from '@my-billings/shared/types/transacao.types';
import {
  MEIO_PAGAMENTO_LABELS,
  MEIO_PAGAMENTO_RULES,
  TIPO_TRANSACAO_LABELS,
} from '@my-billings/shared/types/transacao.types';
import { Button } from '@my-billings/ui';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Checkbox } from '@/shared/components/ui/Checkbox';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useCartoes } from '../../cartoes/hooks/useCartoes';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useContas } from '../../contas/hooks/useContas';
import { LoanInstallmentPicker } from './LoanInstallmentPicker';
import { QuickActionsBar } from './QuickActionsBar';

const transactionSchema = z
  .object({
    descricao: z.string().min(2, 'Mínimo 2 caracteres').max(200, 'Máximo 200 caracteres'),
    valor: z.number().min(0.01, 'Valor mínimo R$ 0,01').max(1000000, 'Valor máximo R$ 1.000.000'),
    data: z.string().min(1, 'Data obrigatória'),
    tipo: z.enum(['receita', 'despesa', 'transferencia']),
    meioPagamento: z.enum([
      'dinheiro',
      'pix',
      'cartao',
      'debito_conta',
      'ted_doc',
      'boleto',
      'saque',
    ]),
    categoriaId: z.string().min(1, 'Categoria obrigatória'),
    contaId: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .optional(),
    cartaoId: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .optional(),
    contaDestinoId: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .optional(),
    recorrente: z.boolean(),
    parcelada: z.boolean(),
    numeroParcelas: z.number().min(2).max(120).optional(),
    mesesRecorrencia: z.number().min(1).max(60).optional(),
    tags: z.array(z.string()).optional(),
    observacoes: z.string().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    const rules = MEIO_PAGAMENTO_RULES[data.meioPagamento];

    if (rules.requiresConta && !data.contaId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${MEIO_PAGAMENTO_LABELS[data.meioPagamento]} requer uma conta`,
        path: ['contaId'],
      });
    }

    if (rules.requiresCartao && !data.cartaoId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${MEIO_PAGAMENTO_LABELS[data.meioPagamento]} requer um cartão`,
        path: ['cartaoId'],
      });
    }

    if (!rules.suportaParcelas && data.parcelada) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${MEIO_PAGAMENTO_LABELS[data.meioPagamento]} não suporta parcelamento`,
        path: ['parcelada'],
      });
    }

    if (data.parcelada && !data.numeroParcelas) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Número de parcelas obrigatório',
        path: ['numeroParcelas'],
      });
    }

    if (data.recorrente && !data.mesesRecorrencia) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Período de recorrência obrigatório',
        path: ['mesesRecorrencia'],
      });
    }

    if (data.tipo === 'transferencia' && !data.contaDestinoId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Conta destino obrigatória para transferências',
        path: ['contaDestinoId'],
      });
    }

    if (data.tipo === 'transferencia' && data.contaId === data.contaDestinoId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Conta origem e destino devem ser diferentes',
        path: ['contaDestinoId'],
      });
    }

    if (rules.validaTipo && !rules.validaTipo.includes(data.tipo)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${MEIO_PAGAMENTO_LABELS[data.meioPagamento]} só pode ser usado para ${rules.validaTipo.join(', ')}`,
        path: ['tipo'],
      });
    }
  });

type TransactionFormData = z.infer<typeof transactionSchema>;

type TransactionFormProps = {
  onSubmit: (data: CreateTransacaoRequest) => Promise<void>;
  disabled?: boolean;
  defaultValues?: Partial<TransactionFormData>;
  isEditing?: boolean;
};

export function TransactionForm({
  onSubmit,
  disabled,
  defaultValues,
  isEditing = false,
}: TransactionFormProps) {
  const [showLoanPicker, setShowLoanPicker] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      tipo: 'despesa',
      meioPagamento: 'pix',
      recorrente: false,
      parcelada: false,
      tags: [],
      ...defaultValues,
    },
  });

  useEffect(() => {
    if (isEditing && defaultValues) {
      reset(defaultValues);
    }
  }, [isEditing, defaultValues, reset]);

  const { data: categoriasData, isLoading: isLoadingCategorias } = useCategorias();
  const { data: contasData, isLoading: isLoadingContas } = useContas();
  const { data: cartoesData, isLoading: isLoadingCartoes } = useCartoes();

  const categoriaEmprestimos = (categoriasData?.data ?? []).find(
    (cat) => cat.nome === 'Empréstimos'
  );

  const handleQuickAction = (defaults: Partial<CreateTransacaoRequest>) => {
    Object.entries(defaults).forEach(([key, value]) => {
      setValue(key as keyof TransactionFormData, value as never);
    });
  };

  const handleLoanSelection = (defaults: Partial<CreateTransacaoRequest>, _parcelaId: string) => {
    Object.entries(defaults).forEach(([key, value]) => {
      setValue(key as keyof TransactionFormData, value as never);
    });
    setShowLoanPicker(false);
  };

  const tipo = watch('tipo');
  const meioPagamento = watch('meioPagamento');
  const parcelada = watch('parcelada');
  const recorrente = watch('recorrente');

  const rules = MEIO_PAGAMENTO_RULES[meioPagamento];

  const tipoOptions = Object.entries(TIPO_TRANSACAO_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const meioPagamentoOptions = Object.entries(MEIO_PAGAMENTO_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const categoriaOptions = (categoriasData?.data ?? []).map((categoria) => ({
    value: categoria._id,
    label: categoria.nome,
  }));

  const contaOptions = (contasData ?? []).map((conta) => ({
    value: conta._id,
    label: conta.nome,
  }));

  const cartaoOptions = (cartoesData ?? []).map((cartao) => ({
    value: cartao._id,
    label: `${cartao.nome} - **** ${cartao.ultimosDigitos}`,
  }));

  if (showLoanPicker) {
    return (
      <LoanInstallmentPicker
        onSelect={handleLoanSelection}
        onCancel={() => setShowLoanPicker(false)}
        categoriaEmprestimosId={categoriaEmprestimos?._id}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!isEditing && (
        <>
          <QuickActionsBar
            onSelect={handleQuickAction}
            onLoanPayment={() => setShowLoanPicker(true)}
          />
          <div className="border-t pt-4" />
        </>
      )}

      <Select
        {...register('tipo')}
        id="tipo"
        label="Tipo"
        required
        options={tipoOptions}
        disabled={disabled}
        error={errors.tipo?.message}
      />

      <Input
        {...register('descricao')}
        id="descricao"
        label="Descrição"
        required
        placeholder="Ex: Supermercado"
        disabled={disabled}
        error={errors.descricao?.message}
      />

      <Input
        {...register('valor', { valueAsNumber: true })}
        id="valor"
        type="number"
        step="0.01"
        label="Valor"
        required
        placeholder="0.00"
        disabled={disabled}
        error={errors.valor?.message}
      />

      <Input
        {...register('data')}
        id="data"
        type="date"
        label="Data"
        required
        disabled={disabled}
        error={errors.data?.message}
      />

      <Select
        {...register('meioPagamento')}
        id="meioPagamento"
        label="Meio de Pagamento"
        required
        options={meioPagamentoOptions}
        disabled={disabled}
        error={errors.meioPagamento?.message}
      />

      <Select
        {...register('categoriaId')}
        id="categoriaId"
        label="Categoria"
        required
        options={categoriaOptions}
        placeholder="Selecione..."
        disabled={disabled || isLoadingCategorias}
        error={errors.categoriaId?.message}
      />

      {rules.requiresConta && (
        <Select
          {...register('contaId')}
          id="contaId"
          label="Conta"
          required
          options={contaOptions}
          placeholder="Selecione..."
          disabled={disabled || isLoadingContas}
          error={errors.contaId?.message}
        />
      )}

      {rules.requiresCartao && (
        <Select
          {...register('cartaoId')}
          id="cartaoId"
          label="Cartão"
          required
          options={cartaoOptions}
          placeholder="Selecione..."
          disabled={disabled || isLoadingCartoes}
          error={errors.cartaoId?.message}
        />
      )}

      {tipo === 'transferencia' && (
        <Select
          {...register('contaDestinoId')}
          id="contaDestinoId"
          label="Conta Destino"
          required
          options={contaOptions}
          placeholder="Selecione..."
          disabled={disabled || isLoadingContas}
          error={errors.contaDestinoId?.message}
        />
      )}

      {rules.suportaParcelas && (
        <Checkbox
          {...register('parcelada')}
          id="parcelada"
          label="Parcelar compra"
          disabled={disabled}
        />
      )}

      {parcelada && rules.suportaParcelas && (
        <Input
          {...register('numeroParcelas', { valueAsNumber: true })}
          id="numeroParcelas"
          type="number"
          min="2"
          max="120"
          label="Número de Parcelas"
          required
          disabled={disabled}
          error={errors.numeroParcelas?.message}
        />
      )}

      <Checkbox
        {...register('recorrente')}
        id="recorrente"
        label="Transação recorrente"
        disabled={disabled}
      />

      {recorrente && (
        <Input
          {...register('mesesRecorrencia', { valueAsNumber: true })}
          id="mesesRecorrencia"
          type="number"
          min="1"
          max="60"
          label="Repetir por (meses)"
          required
          disabled={disabled}
          error={errors.mesesRecorrencia?.message}
        />
      )}

      <Textarea
        {...register('observacoes')}
        id="observacoes"
        label="Observações"
        rows={3}
        placeholder="Anotações adicionais..."
        disabled={disabled}
        error={errors.observacoes?.message}
      />

      <Button type="submit" disabled={disabled} className="w-full">
        Salvar Transação
      </Button>
    </form>
  );
}
