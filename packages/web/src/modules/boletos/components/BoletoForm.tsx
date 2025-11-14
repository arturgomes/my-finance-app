import type { CreateBoletoRequest, TipoBoleto } from '@my-billings/shared/types/boleto.types';
import { Button } from '@my-billings/ui';
import { format } from 'date-fns';
import { useId, useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useCreateBoleto } from '../hooks/useBoletos';

type BoletoFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

const TIPO_OPTIONS: { value: TipoBoleto; label: string }[] = [
  { value: 'agua', label: 'Água' },
  { value: 'luz', label: 'Luz' },
  { value: 'gas', label: 'Gás' },
  { value: 'internet', label: 'Internet' },
  { value: 'telefone', label: 'Telefone' },
  { value: 'condominio', label: 'Condomínio' },
  { value: 'iptu', label: 'IPTU' },
  { value: 'aluguel', label: 'Aluguel' },
  { value: 'outros', label: 'Outros' },
];

export const BoletoForm = ({ onSuccess, onCancel }: BoletoFormProps) => {
  const recorrenteId = useId();
  const observacoesId = useId();
  const toast = useToast();

  const [formData, setFormData] = useState({
    descricao: '',
    tipo: 'luz' as TipoBoleto,
    valor: '',
    dataVencimento: format(new Date(), 'yyyy-MM-dd'),
    dataEmissao: format(new Date(), 'yyyy-MM-dd'),
    categoriaId: '',
    fornecedor: '',
    codigoBarras: '',
    numeroCliente: '',
    mesReferencia: format(new Date(), 'MM/yyyy'),
    recorrente: false,
    diaVencimentoRecorrente: '',
    observacoes: '',
  });

  const createMutation = useCreateBoleto();
  const { data: categoriasData, isLoading: isLoadingCategorias } = useCategorias();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: CreateBoletoRequest = {
      descricao: formData.descricao,
      tipo: formData.tipo,
      valor: Number(formData.valor),
      dataVencimento: formData.dataVencimento,
      dataEmissao: formData.dataEmissao,
      categoriaId: formData.categoriaId || undefined,
      recorrente: formData.recorrente,
      diaVencimentoRecorrente: formData.recorrente
        ? Number(formData.diaVencimentoRecorrente)
        : undefined,
      fornecedor: formData.fornecedor || undefined,
      codigoBarras: formData.codigoBarras || undefined,
      numeroCliente: formData.numeroCliente || undefined,
      mesReferencia: formData.mesReferencia || undefined,
      observacoes: formData.observacoes || undefined,
    };

    try {
      await createMutation.mutateAsync(data);
      toast.success({
        title: 'Boleto criado!',
        description: formData.recorrente
          ? 'Boleto recorrente criado com sucesso.'
          : 'Boleto criado com sucesso.',
      });
      onSuccess?.();
    } catch (error) {
      toast.error({
        title: 'Erro ao criar boleto',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Descrição"
        value={formData.descricao}
        onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
        placeholder="Ex: Conta de Luz - Janeiro/2025"
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Tipo"
          value={formData.tipo}
          onChange={(e) => setFormData({ ...formData, tipo: e.target.value as TipoBoleto })}
          required
        >
          {TIPO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Input
          label="Valor"
          type="number"
          value={formData.valor}
          onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
          placeholder="0.00"
          step="0.01"
          min="0.01"
          required
        />
      </div>

      <Select
        label="Categoria (opcional)"
        value={formData.categoriaId}
        onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
        disabled={isLoadingCategorias}
      >
        <option value="">Padrão (Contas a Pagar)</option>
        {categoriasData?.data.map((categoria) => (
          <option key={categoria._id} value={categoria._id}>
            {categoria.nome}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Data de Vencimento"
          type="date"
          value={formData.dataVencimento}
          onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
          required
        />

        <Input
          label="Data de Emissão"
          type="date"
          value={formData.dataEmissao}
          onChange={(e) => setFormData({ ...formData, dataEmissao: e.target.value })}
          required
        />
      </div>

      <Input
        label="Fornecedor"
        value={formData.fornecedor}
        onChange={(e) => setFormData({ ...formData, fornecedor: e.target.value })}
        placeholder="Ex: Cemig, Copasa, NET"
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Código de Barras"
          value={formData.codigoBarras}
          onChange={(e) => setFormData({ ...formData, codigoBarras: e.target.value })}
          placeholder="Linha digitável (opcional)"
        />

        <Input
          label="Número do Cliente"
          value={formData.numeroCliente}
          onChange={(e) => setFormData({ ...formData, numeroCliente: e.target.value })}
          placeholder="Ex: 123456789"
        />
      </div>

      <Input
        label="Mês de Referência"
        value={formData.mesReferencia}
        onChange={(e) => setFormData({ ...formData, mesReferencia: e.target.value })}
        placeholder="MM/YYYY (Ex: 01/2025)"
      />

      <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id={recorrenteId}
            checked={formData.recorrente}
            onChange={(e) =>
              setFormData({
                ...formData,
                recorrente: e.target.checked,
                diaVencimentoRecorrente: '',
              })
            }
            className="h-4 w-4 rounded border-gray-300"
          />
          <label htmlFor={recorrenteId} className="text-sm font-medium cursor-pointer">
            Boleto recorrente (gera automaticamente todo mês)
          </label>
        </div>

        {formData.recorrente && (
          <Input
            label="Dia de Vencimento Recorrente"
            type="number"
            value={formData.diaVencimentoRecorrente}
            onChange={(e) => setFormData({ ...formData, diaVencimentoRecorrente: e.target.value })}
            placeholder="Digite o dia (1-31)"
            min="1"
            max="31"
            required={formData.recorrente}
          />
        )}
      </div>

      <div>
        <label htmlFor={observacoesId} className="block text-sm font-medium mb-1">
          Observações
        </label>
        <textarea
          id={observacoesId}
          value={formData.observacoes}
          onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
          placeholder="Informações adicionais (opcional)"
          rows={3}
          className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Criando...' : 'Criar Boleto'}
        </Button>
      </div>

      {createMutation.isError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm font-medium">Erro ao criar boleto</p>
          <p className="text-red-600 text-sm mt-1">
            {createMutation.error?.message || 'Verifique os dados e tente novamente.'}
          </p>
        </div>
      )}
    </form>
  );
};
