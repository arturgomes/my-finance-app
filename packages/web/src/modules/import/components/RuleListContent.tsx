import type { RegraCategorizacaoResponse } from '@my-billings/shared/types/regra-categorizacao.types';
import { CategorizationRuleCard } from './CategorizationRuleCard';

type RuleListContentProps = {
  rules: RegraCategorizacaoResponse[];
  total: number;
  getCategoryName: (id: string) => string | undefined;
  onEdit: (rule: RegraCategorizacaoResponse) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, active: boolean) => void;
};

export const RuleListContent = ({
  rules,
  total,
  getCategoryName,
  onEdit,
  onDelete,
  onToggleActive,
}: RuleListContentProps) => {
  return (
    <div className="space-y-3">
      <div className="text-sm text-gray-600">
        {total} {total === 1 ? 'regra encontrada' : 'regras encontradas'}
        {total >= 100 && (
          <span className="ml-2 text-yellow-600 font-medium">
            (Limite máximo de 100 regras atingido)
          </span>
        )}
      </div>
      {rules.map((rule) => (
        <CategorizationRuleCard
          key={rule._id}
          rule={rule}
          categoryName={getCategoryName(rule.categoriaId)}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
        />
      ))}
    </div>
  );
};
