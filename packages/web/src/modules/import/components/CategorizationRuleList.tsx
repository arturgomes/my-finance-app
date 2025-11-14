import type {
  RegraCategorizacaoFilters,
  RegraCategorizacaoResponse,
  UpdateRegraCategorizacaoRequest,
} from '@my-billings/shared/types/regra-categorizacao.types';
import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Select } from '@/shared/components/ui/Select';
import { useCategorias } from '../../categorias/hooks/useCategorias';
import { useDeleteRule, useRules, useUpdateRule } from '../hooks/useCategorizationRules';
import { CategorizationRuleForm } from './CategorizationRuleForm';
import { RuleListContent } from './RuleListContent';
import { RuleListEmpty } from './RuleListEmpty';

export const CategorizationRuleList = () => {
  const toast = useToast();
  const [filters, setFilters] = useState<RegraCategorizacaoFilters>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRule, setEditingRule] = useState<RegraCategorizacaoResponse | null>(null);

  const { data: rulesData, isLoading: isLoadingRules, error } = useRules(filters);
  const { data: categoriasData } = useCategorias();
  const deleteMutation = useDeleteRule();
  const updateMutation = useUpdateRule(editingRule?._id || '');

  const handleToggleActive = async (_id: string, ativo: boolean) => {
    try {
      const data: UpdateRegraCategorizacaoRequest = { ativo };
      await updateMutation.mutateAsync(data);
      const action = ativo ? 'ativada' : 'desativada';
      toast.success({
        title: `Regra ${action}`,
        description: `A regra foi ${action} com sucesso.`,
      });
    } catch (err) {
      toast.error({
        title: 'Erro ao atualizar regra',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Regra excluída',
        description: 'A regra foi excluída com sucesso.',
      });
    } catch (err) {
      toast.error({
        title: 'Erro ao excluir regra',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
    }
  };

  const getCategoryName = (categoryId: string): string | undefined => {
    return categoriasData?.categorias.find((cat) => cat._id === categoryId)?.nome;
  };

  const handleStatusFilterChange = (value: string) => {
    setFilters({
      ...filters,
      ativo: value === '' ? undefined : value === 'true',
    });
  };

  const handleCategoryFilterChange = (value: string) => {
    setFilters({ ...filters, categoriaId: value || undefined });
  };

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <p className="text-sm text-red-800">
          Erro ao carregar regras: {error instanceof Error ? error.message : 'Erro desconhecido'}
        </p>
      </div>
    );
  }

  const hasRules = rulesData && rulesData.regras.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Regras de Categorização</h2>
          <p className="text-sm text-gray-600 mt-1">
            Configure regras personalizadas para categorizar automaticamente suas transações
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancelar' : 'Nova Regra'}
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Criar Nova Regra</h3>
          <CategorizationRuleForm
            onSuccess={() => setShowCreateForm(false)}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Status"
          value={filters.ativo === undefined ? '' : filters.ativo ? 'true' : 'false'}
          onChange={(e) => handleStatusFilterChange(e.target.value)}
          options={[
            { value: '', label: 'Todas' },
            { value: 'true', label: 'Ativas' },
            { value: 'false', label: 'Inativas' },
          ]}
        />
        <Select
          label="Categoria"
          value={filters.categoriaId || ''}
          onChange={(e) => handleCategoryFilterChange(e.target.value)}
          options={[
            { value: '', label: 'Todas' },
            ...(categoriasData?.categorias.map((cat) => ({
              value: cat._id,
              label: cat.nome,
            })) || []),
          ]}
        />
      </div>

      {/* Rules List */}
      {isLoadingRules ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
        </div>
      ) : hasRules ? (
        <RuleListContent
          rules={rulesData.regras}
          total={rulesData.total}
          getCategoryName={getCategoryName}
          onEdit={setEditingRule}
          onDelete={handleDelete}
          onToggleActive={handleToggleActive}
        />
      ) : (
        <RuleListEmpty onCreateClick={() => setShowCreateForm(true)} />
      )}

      {/* Edit Modal */}
      {editingRule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Editar Regra</h3>
            <CategorizationRuleForm
              onSuccess={() => setEditingRule(null)}
              onCancel={() => setEditingRule(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
