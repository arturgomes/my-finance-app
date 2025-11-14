import { Input } from '@my-billings/ui';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import {
  INDEXADOR_OPTIONS,
  LIQUIDEZ_OPTIONS,
  PERFIL_RISCO_OPTIONS,
  STATUS_INVESTIMENTO_OPTIONS,
  TIPO_INVESTIMENTO_OPTIONS,
} from '../constants/investment-options';
import type { InvestmentFormData } from './InvestmentForm';

type FormFieldsProps = {
  register: UseFormRegister<InvestmentFormData>;
  errors: FieldErrors<InvestmentFormData>;
  isLoading: boolean;
  isEditing: boolean;
};

export function DescriptionField({ register, errors, isLoading }: FormFieldsProps) {
  return (
    <Input.Root>
      <Input.Label>Descrição</Input.Label>
      <Input.Field
        {...register('descricao')}
        placeholder="Ex: Tesouro IPCA+ 2035"
        disabled={isLoading}
      />
      {errors.descricao && <Input.Error>{errors.descricao.message}</Input.Error>}
    </Input.Root>
  );
}

export function InvestmentTypeFields({ register, errors, isLoading, isEditing }: FormFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label htmlFor="tipoInvestimento" className="block text-sm font-medium mb-1 text-gray-700">
          Tipo de Investimento
        </label>
        <select
          id="tipoInvestimento"
          {...register('tipoInvestimento')}
          disabled={isLoading || isEditing}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        >
          <option value="">Selecione o tipo</option>
          {TIPO_INVESTIMENTO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.tipoInvestimento && (
          <p className="text-sm text-red-600 mt-1">{errors.tipoInvestimento.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="perfilRisco" className="block text-sm font-medium mb-1 text-gray-700">
          Perfil de Risco
        </label>
        <select
          id="perfilRisco"
          {...register('perfilRisco')}
          disabled={isLoading || isEditing}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        >
          <option value="">Selecione o perfil</option>
          {PERFIL_RISCO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.perfilRisco && (
          <p className="text-sm text-red-600 mt-1">{errors.perfilRisco.message}</p>
        )}
      </div>
    </div>
  );
}

export function ValueFields({ register, errors, isLoading, isEditing }: FormFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Input.Root>
        <Input.Label>Valor Aplicado (R$)</Input.Label>
        <Input.Field
          type="number"
          step="0.01"
          {...register('valorAplicado', { valueAsNumber: true })}
          placeholder="0.00"
          disabled={isLoading || isEditing}
        />
        {errors.valorAplicado && <Input.Error>{errors.valorAplicado.message}</Input.Error>}
      </Input.Root>

      <Input.Root>
        <Input.Label>Valor Atual (R$)</Input.Label>
        <Input.Field
          type="number"
          step="0.01"
          {...register('valorAtual', { valueAsNumber: true })}
          placeholder="0.00"
          disabled={isLoading}
        />
        {errors.valorAtual && <Input.Error>{errors.valorAtual.message}</Input.Error>}
      </Input.Root>
    </div>
  );
}

export function DateFields({ register, errors, isLoading, isEditing }: FormFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Input.Root>
        <Input.Label>Data de Aplicação</Input.Label>
        <Input.Field type="date" {...register('dataAplicacao')} disabled={isLoading || isEditing} />
        {errors.dataAplicacao && <Input.Error>{errors.dataAplicacao.message}</Input.Error>}
      </Input.Root>

      <Input.Root>
        <Input.Label>Data de Vencimento (opcional)</Input.Label>
        <Input.Field type="date" {...register('dataVencimento')} disabled={isLoading} />
        {errors.dataVencimento && <Input.Error>{errors.dataVencimento.message}</Input.Error>}
      </Input.Root>
    </div>
  );
}

export function RateAndIndexFields({ register, errors, isLoading }: FormFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Input.Root>
        <Input.Label>Taxa de Rendimento % (opcional)</Input.Label>
        <Input.Field
          type="number"
          step="0.01"
          {...register('taxaRendimento', { valueAsNumber: true })}
          placeholder="0.00"
          disabled={isLoading}
        />
        {errors.taxaRendimento && <Input.Error>{errors.taxaRendimento.message}</Input.Error>}
      </Input.Root>

      <div>
        <label htmlFor="indexador" className="block text-sm font-medium mb-1 text-gray-700">
          Indexador
        </label>
        <select
          id="indexador"
          {...register('indexador')}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        >
          <option value="">Nenhum</option>
          {INDEXADOR_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.indexador && (
          <p className="text-sm text-red-600 mt-1">{errors.indexador.message}</p>
        )}
      </div>
    </div>
  );
}

export function LiquidityField({ register, errors, isLoading }: FormFieldsProps) {
  return (
    <div>
      <label htmlFor="liquidez" className="block text-sm font-medium mb-1 text-gray-700">
        Liquidez
      </label>
      <select
        id="liquidez"
        {...register('liquidez')}
        disabled={isLoading}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
      >
        <option value="">Selecione a liquidez</option>
        {LIQUIDEZ_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {errors.liquidez && <p className="text-sm text-red-600 mt-1">{errors.liquidez.message}</p>}
    </div>
  );
}

export function StatusField({ register, errors, isLoading }: FormFieldsProps) {
  return (
    <div>
      <label htmlFor="status" className="block text-sm font-medium mb-1 text-gray-700">
        Status
      </label>
      <select
        id="status"
        {...register('status')}
        disabled={isLoading}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
      >
        <option value="">Selecione o status</option>
        {STATUS_INVESTIMENTO_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {errors.status && <p className="text-sm text-red-600 mt-1">{errors.status.message}</p>}
    </div>
  );
}

type AccountFieldProps = FormFieldsProps & {
  contasAtivas: Array<{ _id: string; nome: string }>;
};

export function AccountField({ register, errors, isLoading, contasAtivas }: AccountFieldProps) {
  return (
    <div>
      <label htmlFor="contaId" className="block text-sm font-medium mb-1 text-gray-700">
        Conta (opcional)
      </label>
      <select
        id="contaId"
        {...register('contaId')}
        disabled={isLoading}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
      >
        <option value="">Nenhuma</option>
        {contasAtivas.map((conta) => (
          <option key={conta._id} value={conta._id}>
            {conta.nome}
          </option>
        ))}
      </select>
      {errors.contaId && <p className="text-sm text-red-600 mt-1">{errors.contaId.message}</p>}
    </div>
  );
}

type GoalFieldProps = FormFieldsProps & {
  metasAtivas: Array<{ _id: string; descricao: string }>;
};

export function GoalField({ register, errors, isLoading, metasAtivas }: GoalFieldProps) {
  return (
    <div>
      <label htmlFor="metaId" className="block text-sm font-medium mb-1 text-gray-700">
        Meta (opcional)
      </label>
      <select
        id="metaId"
        {...register('metaId')}
        disabled={isLoading}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
      >
        <option value="">Nenhuma</option>
        {metasAtivas.map((meta) => (
          <option key={meta._id} value={meta._id}>
            {meta.descricao}
          </option>
        ))}
      </select>
      {errors.metaId && <p className="text-sm text-red-600 mt-1">{errors.metaId.message}</p>}
    </div>
  );
}

type TransactionCheckboxProps = {
  register: UseFormRegister<InvestmentFormData>;
  checkboxId: string;
};

export function TransactionCheckbox({ register, checkboxId }: TransactionCheckboxProps) {
  return (
    <div className="flex items-center gap-2">
      <input type="checkbox" id={checkboxId} {...register('criarTransacao')} />
      <label htmlFor={checkboxId} className="text-sm">
        Criar transação automática para o valor aplicado
      </label>
    </div>
  );
}
