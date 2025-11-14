import type {
  CreateRegraCategorizacaoRequest,
  TipoCorrespondencia,
} from '@my-billings/shared/types/regra-categorizacao.types';
import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useCreateRule } from '../hooks/useCategorizationRules';

type CategorizationRuleFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

const TIPO_CORRESPONDENCIA_OPTIONS: { value: TipoCorrespondencia; label: string }[] = [
  { value: 'contém', label: 'Contém' },
  { value: 'exato', label: 'Exato' },
  { value: 'regex', label: 'Expressão Regular (Regex)' },
];

export const CategorizationRuleForm = ({ onSuccess, onCancel }: CategorizationRuleFormProps) => {
  const toast = useToast();
  const [formData, setFormData] = useState({
    padrao: '',
    categoriaId: '',
    tipoCorrespondencia: 'contém' as TipoCorrespondencia,
    prioridade: 0,
    observacoes: '',
  });

  const createMutation = useCreateRule();
  const { data: categoriasData, isLoading: isLoadingCategorias } = useCategorias();

  const validateRegex = (pattern: string): boolean => {
    try {
      new RegExp(pattern);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate regex if type is regex
    if (formData.tipoCorrespondencia === 'regex' && !validateRegex(formData.padrao)) {
      toast.error({
        title: 'Regex inválido',
        description: 'O padrão informado não é uma expressão regular válida.',
      });
      return;
    }

    const data: CreateRegraCategorizacaoRequest = {
      padrao: formData.padrao,
      categoriaId: formData.categoriaId,
      tipoCorrespondencia: formData.tipoCorrespondencia,
      prioridade: formData.prioridade || 0,
      observacoes: formData.observacoes || undefined,
    };

    try {
      await createMutation.mutateAsync(data);
      toast.success({
        title: 'Regra criada!',
        description: 'A regra de categorização foi criada com sucesso.',
      });
      onSuccess?.();
    } catch (error) {
      toast.error({
        title: 'Erro ao criar regra',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Padrão"
        value={formData.padrao}
        onChange={(e) => setFormData({ ...formData, padrao: e.target.value })}
        placeholder="Ex: UBER, Netflix, ^(IFOOD|RAPPI)"
        required
        helpText={
          formData.tipoCorrespondencia === 'contém'
            ? 'Busca por este texto na descrição (case-insensitive)'
            : formData.tipoCorrespondencia === 'exato'
              ? 'Deve corresponder exatamente à descrição'
              : 'Expressão regular para correspondências avançadas'
        }
      />

      <Select
        label="Tipo de Correspondência"
        value={formData.tipoCorrespondencia}
        onChange={(e) =>
          setFormData({ ...formData, tipoCorrespondencia: e.target.value as TipoCorrespondencia })
        }
        options={TIPO_CORRESPONDENCIA_OPTIONS}
        required
      />

      <Select
        label="Categoria"
        value={formData.categoriaId}
        onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
        options={
          isLoadingCategorias
            ? [{ value: '', label: 'Carregando...' }]
            : [
                { value: '', label: 'Selecione uma categoria' },
                ...(categoriasData?.categorias.map((cat) => ({
                  value: cat._id,
                  label: cat.nome,
                })) || []),
              ]
        }
        required
        disabled={isLoadingCategorias}
      />

      <Input
        label="Prioridade (opcional)"
        type="number"
        value={formData.prioridade}
        onChange={(e) => setFormData({ ...formData, prioridade: Number(e.target.value) })}
        placeholder="0"
        min={0}
        helpText="Maior número = maior prioridade. Use para resolver conflitos entre regras."
      />

      <div>
        <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700 mb-1">
          Observações (opcional)
        </label>
        <textarea
          id="observacoes"
          value={formData.observacoes}
          onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
          placeholder="Notas sobre esta regra..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Examples */}
      <div className="bg-blue-50 rounded-lg p-4 space-y-2">
        <h4 className="font-semibold text-sm text-blue-900">Exemplos</h4>
        <div className="text-xs text-blue-800 space-y-1">
          <p>
            <strong>Contém:</strong> "UBER" → Corresponde a "UBER *TRIP", "UBER EATS"
          </p>
          <p>
            <strong>Exato:</strong> "Netflix" → Corresponde apenas a "Netflix" (case-insensitive)
          </p>
          <p>
            <strong>Regex:</strong> "^(IFOOD|RAPPI)" → Corresponde a textos que começam com IFOOD ou
            RAPPI
          </p>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Criando...' : 'Criar Regra'}
        </Button>
      </div>
    </form>
  );
};
