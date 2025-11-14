import { zodResolver } from '@hookform/resolvers/zod';
import type {
  Indexador,
  LiquidezInvestimento,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
} from '@my-billings/shared';
import { Button } from '@my-billings/ui';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useContas } from '../../contas/hooks/useContas';
import { useGoals } from '../../planning/hooks/useGoals';
import { useCreateInvestment, useUpdateInvestment } from '../hooks/useInvestments';
import {
  AccountField,
  DateFields,
  DescriptionField,
  GoalField,
  InvestmentTypeFields,
  LiquidityField,
  RateAndIndexFields,
  StatusField,
  TransactionCheckbox,
  ValueFields,
} from './InvestmentFormFields';

const investmentSchema = z
  .object({
    descricao: z.string().min(2, 'Mínimo 2 caracteres').max(200, 'Máximo 200 caracteres'),
    tipoInvestimento: z.enum([
      'cdb',
      'lci',
      'lca',
      'tesouro_direto',
      'fundos_investimento',
      'acoes',
      'fiis',
      'cri_cra',
      'debentures',
      'poupanca',
      'previdencia_privada',
      'outro',
    ]),
    perfilRisco: z.enum(['conservador', 'moderado', 'arrojado']),
    valorAplicado: z.number().min(0.01, 'Valor mínimo R$ 0,01'),
    valorAtual: z.number().min(0.01, 'Valor mínimo R$ 0,01'),
    dataAplicacao: z.string().min(1, 'Data obrigatória'),
    dataVencimento: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .optional(),
    taxaRendimento: z
      .number()
      .min(0, 'Taxa não pode ser negativa')
      .optional()
      .nullable()
      .transform((val) => (val === null ? undefined : val)),
    indexador: z.enum(['prefixado', 'cdi', 'ipca', 'selic', 'igpm']),
    liquidez: z.enum(['imediata', 'd1', 'd30', 'vencimento']),
    status: z.enum(['ativo', 'resgatado', 'vencido']).optional(),
    contaId: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .optional(),
    metaId: z
      .string()
      .transform((val) => (val === '' ? undefined : val))
      .optional(),
    criarTransacao: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.dataVencimento && data.dataVencimento <= data.dataAplicacao) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Data de vencimento deve ser posterior à data de aplicação',
        path: ['dataVencimento'],
      });
    }
  });

export type InvestmentFormData = z.infer<typeof investmentSchema>;

type Investment = {
  _id: string;
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: string;
  dataVencimento?: string;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez: LiquidezInvestimento;
  status: StatusInvestimento;
  contaId?: string;
  metaId?: string;
};

type InvestmentFormProps = {
  investment?: Investment;
  onSuccess?: () => void;
  onCancel?: () => void;
};

function getDefaultValues(investment?: Investment): Partial<InvestmentFormData> {
  if (investment) {
    return {
      descricao: investment.descricao,
      tipoInvestimento: investment.tipoInvestimento,
      perfilRisco: investment.perfilRisco,
      valorAplicado: investment.valorAplicado,
      valorAtual: investment.valorAtual,
      dataAplicacao: new Date(investment.dataAplicacao).toISOString().split('T')[0],
      dataVencimento: investment.dataVencimento
        ? new Date(investment.dataVencimento).toISOString().split('T')[0]
        : '',
      taxaRendimento: investment.taxaRendimento,
      indexador: investment.indexador || 'cdi',
      liquidez: investment.liquidez,
      status: investment.status,
      contaId: investment.contaId || '',
      metaId: investment.metaId || '',
    };
  }

  return {
    tipoInvestimento: 'cdb',
    perfilRisco: 'moderado',
    indexador: 'cdi',
    liquidez: 'd1',
    dataAplicacao: new Date().toISOString().split('T')[0],
    criarTransacao: false,
  };
}

function useInvestmentFormSubmit(
  investment: Investment | undefined,
  createMutation: ReturnType<typeof useCreateInvestment>,
  updateMutation: ReturnType<typeof useUpdateInvestment>,
  onSuccess?: () => void
) {
  return async (data: InvestmentFormData) => {
    try {
      if (investment) {
        await updateMutation.mutateAsync({
          id: investment._id,
          data: {
            descricao: data.descricao,
            valorAtual: data.valorAtual,
            dataVencimento: data.dataVencimento,
            taxaRendimento: data.taxaRendimento,
            indexador: data.indexador,
            liquidez: data.liquidez,
            status: data.status,
          },
        });
      } else {
        await createMutation.mutateAsync({
          descricao: data.descricao,
          tipoInvestimento: data.tipoInvestimento,
          perfilRisco: data.perfilRisco,
          valorAplicado: data.valorAplicado,
          valorAtual: data.valorAtual,
          dataAplicacao: data.dataAplicacao,
          dataVencimento: data.dataVencimento,
          taxaRendimento: data.taxaRendimento,
          indexador: data.indexador,
          liquidez: data.liquidez,
          contaId: data.contaId,
          metaId: data.metaId,
          criarTransacao: data.criarTransacao,
        });
      }
      onSuccess?.();
    } catch (_error) {
      // Error is handled by mutation state
    }
  };
}

export function InvestmentForm({ investment, onSuccess, onCancel }: InvestmentFormProps) {
  const checkboxId = useId();
  const { data: contasData } = useContas();
  const { data: goalsData } = useGoals({ status: 'em_andamento' });

  const createMutation = useCreateInvestment();
  const updateMutation = useUpdateInvestment();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InvestmentFormData>({
    resolver: zodResolver(investmentSchema),
    defaultValues: getDefaultValues(investment),
  });

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const hasError = createMutation.isError || updateMutation.isError;
  const contasAtivas = contasData?.data?.filter((c) => c.ativo) || [];
  const metasAtivas = goalsData?.goals || [];

  const onFormSubmit = useInvestmentFormSubmit(
    investment,
    createMutation,
    updateMutation,
    onSuccess
  );
  const isEditing = !!investment;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <DescriptionField
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
      />
      <InvestmentTypeFields
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
      />
      <ValueFields
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
      />
      <DateFields register={register} errors={errors} isLoading={isLoading} isEditing={isEditing} />
      <RateAndIndexFields
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
      />
      <LiquidityField
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
      />

      {investment && (
        <StatusField
          register={register}
          errors={errors}
          isLoading={isLoading}
          isEditing={isEditing}
        />
      )}

      <AccountField
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
        contasAtivas={contasAtivas}
      />

      <GoalField
        register={register}
        errors={errors}
        isLoading={isLoading}
        isEditing={isEditing}
        metasAtivas={metasAtivas}
      />

      {!investment && <TransactionCheckbox register={register} checkboxId={checkboxId} />}

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {investment ? 'Atualizar' : 'Criar'} Investimento
        </Button>
      </div>

      {hasError && (
        <p className="text-red-600 text-sm">
          Erro ao salvar investimento. Verifique os dados e tente novamente.
        </p>
      )}
    </form>
  );
}
