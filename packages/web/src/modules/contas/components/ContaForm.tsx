import type { TipoConta } from '@my-billings/shared';
import { Button } from '@my-billings/ui';
import { useId, useState } from 'react';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { useCreateConta, useUpdateConta } from '../hooks/useContas';

type ContaFormProps = {
  conta?: {
    _id: string;
    nome: string;
    tipo: TipoConta;
    banco?: string;
    agencia?: string;
    numeroConta?: string;
    cor?: string;
    saldoInicial: number;
    saldoAtual: number;
    ativo: boolean;
  };
  formId?: string;
  hideButtons?: boolean;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export const ContaForm = ({ conta, formId, hideButtons, onSuccess, onCancel }: ContaFormProps) => {
  const corId = useId();
  const ativoId = useId();
  const [formData, setFormData] = useState({
    nome: conta?.nome || '',
    tipo: conta?.tipo || ('corrente' as TipoConta),
    banco: conta?.banco || '',
    agencia: conta?.agencia || '',
    numeroConta: conta?.numeroConta || '',
    cor: conta?.cor || '#6366F1',
    saldoInicial: conta?.saldoInicial?.toString() || '0',
    ativo: conta?.ativo ?? true,
  });

  const createMutation = useCreateConta();
  const updateMutation = useUpdateConta();

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const baseData = {
      nome: formData.nome,
      tipo: formData.tipo,
      banco: formData.banco || undefined,
      agencia: formData.agencia || undefined,
      numeroConta: formData.numeroConta || undefined,
      cor: formData.cor,
      ativo: formData.ativo,
    };

    try {
      if (conta) {
        await updateMutation.mutateAsync({ id: conta._id, data: baseData });
      } else {
        await createMutation.mutateAsync({
          ...baseData,
          saldoInicial: Number(formData.saldoInicial),
        });
      }
      onSuccess?.();
    } catch (_error) {
      // Error is handled by mutation state
    }
  };

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nome da Conta"
        value={formData.nome}
        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
        placeholder="Ex: Conta Corrente Nubank"
        required
      />

      <Select
        label="Tipo de Conta"
        value={formData.tipo}
        onChange={(e) => setFormData({ ...formData, tipo: e.target.value as TipoConta })}
        required
      >
        <option value="corrente">Conta Corrente</option>
        <option value="poupanca">Poupança</option>
        <option value="investimento">Investimento</option>
        <option value="dinheiro">Dinheiro</option>
        <option value="outro">Outro</option>
      </Select>

      <Input
        label="Banco"
        value={formData.banco}
        onChange={(e) => setFormData({ ...formData, banco: e.target.value })}
        placeholder="Ex: Nubank"
      />

      <div>
        <label htmlFor={corId} className="block text-sm font-medium mb-1">
          Cor
        </label>
        <input
          type="color"
          id={corId}
          value={formData.cor}
          onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
          className="h-10 w-full rounded border cursor-pointer"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Agência"
          value={formData.agencia}
          onChange={(e) => setFormData({ ...formData, agencia: e.target.value })}
          placeholder="0001"
        />

        <Input
          label="Número da Conta"
          value={formData.numeroConta}
          onChange={(e) => setFormData({ ...formData, numeroConta: e.target.value })}
          placeholder="12345-6"
        />
      </div>

      {!conta && (
        <Input
          label="Saldo Inicial"
          type="number"
          value={formData.saldoInicial}
          onChange={(e) => setFormData({ ...formData, saldoInicial: e.target.value })}
          placeholder="0.00"
          step="0.01"
          required
        />
      )}

      {conta && (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id={ativoId}
            checked={formData.ativo}
            onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
          />
          <label htmlFor={ativoId}>Conta ativa</label>
        </div>
      )}

      {!hideButtons && (
        <div className="flex gap-2 justify-end">
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {conta ? 'Atualizar' : 'Criar'} Conta
          </Button>
        </div>
      )}

      {(createMutation.isError || updateMutation.isError) && (
        <p className="text-red-600 text-sm">
          Erro ao salvar conta. Verifique os dados e tente novamente.
        </p>
      )}
    </form>
  );
};
