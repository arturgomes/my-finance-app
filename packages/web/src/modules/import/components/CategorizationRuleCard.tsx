import type { RegraCategorizacaoResponse } from '@my-billings/shared/types/regra-categorizacao.types';
import { Button } from '@my-billings/ui';

type CategorizationRuleCardProps = {
  rule: RegraCategorizacaoResponse;
  categoryName?: string;
  onEdit: (rule: RegraCategorizacaoResponse) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, active: boolean) => void;
};

const TIPO_BADGES = {
  contém: { label: 'Contém', color: 'bg-blue-100 text-blue-800' },
  exato: { label: 'Exato', color: 'bg-purple-100 text-purple-800' },
  regex: { label: 'Regex', color: 'bg-orange-100 text-orange-800' },
};

export const CategorizationRuleCard = ({
  rule,
  categoryName,
  onEdit,
  onDelete,
  onToggleActive,
}: CategorizationRuleCardProps) => {
  const badge = TIPO_BADGES[rule.tipoCorrespondencia];

  return (
    <div
      className={`border rounded-lg p-4 transition-colors ${rule.ativo ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-300 opacity-60'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          {/* Pattern → Category */}
          <div className="flex items-center gap-2 flex-wrap">
            <code className="px-2 py-1 bg-gray-100 rounded text-sm font-mono text-gray-900">
              {rule.padrao}
            </code>
            <span className="text-gray-400">→</span>
            <span className="font-medium text-gray-900">{categoryName || 'Categoria'}</span>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${badge.color}`}
            >
              {badge.label}
            </span>
            {rule.prioridade > 0 && (
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                Prioridade: {rule.prioridade}
              </span>
            )}
            {!rule.ativo && (
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                Inativa
              </span>
            )}
          </div>

          {/* Observations */}
          {rule.observacoes && <p className="text-sm text-gray-600 italic">{rule.observacoes}</p>}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onToggleActive(rule._id, !rule.ativo)}
            title={rule.ativo ? 'Desativar regra' : 'Ativar regra'}
          >
            {rule.ativo ? (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <title>Ícone de visibilidade</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <title>Ícone de invisibilidade</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                />
              </svg>
            )}
          </Button>
          <Button size="sm" variant="outline" onClick={() => onEdit(rule)} title="Editar regra">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Ícone de edição</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (confirm('Tem certeza que deseja excluir esta regra?')) {
                onDelete(rule._id);
              }
            }}
            title="Excluir regra"
            className="text-red-600 hover:text-red-700 hover:border-red-300"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Ícone de exclusão</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
};
