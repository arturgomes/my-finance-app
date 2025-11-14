import type { Investimento } from '@my-billings/shared/types/investimento.types';
import { Card } from '@my-billings/ui';
import { Edit2, MoreVertical, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { InvestmentMetrics } from './InvestmentMetrics';

type InvestmentCardProps = {
  investment: Investimento;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
};

export function InvestmentCard({ investment, onEdit, onDelete }: InvestmentCardProps) {
  const rentabilidade =
    investment.valorAtual > investment.valorAplicado
      ? ((investment.valorAtual - investment.valorAplicado) / investment.valorAplicado) * 100
      : 0;

  const isPositive = investment.valorAtual >= investment.valorAplicado;

  return (
    <Card.Root className="hover:shadow-md transition-shadow">
      <Card.Content className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">{investment.descricao}</h3>
              <StatusBadge status={investment.status} />
              <RiskBadge perfilRisco={investment.perfilRisco} />
            </div>

            <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
              <span className="capitalize">{investment.tipoInvestimento.replace(/_/g, ' ')}</span>
              <span>•</span>
              <span>
                Aplicação: {new Date(investment.dataAplicacao).toLocaleDateString('pt-BR')}
              </span>
              {investment.dataVencimento && (
                <>
                  <span>•</span>
                  <span>
                    Vencimento: {new Date(investment.dataVencimento).toLocaleDateString('pt-BR')}
                  </span>
                </>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4">
              <InvestmentMetrics
                label="Aplicado"
                value={investment.valorAplicado}
                format="currency"
              />
              <InvestmentMetrics label="Atual" value={investment.valorAtual} format="currency" />
              <div className="text-center">
                <div className="text-xs text-gray-500 mb-1">Rentabilidade</div>
                <div
                  className={`text-lg font-bold flex items-center justify-center gap-1 ${
                    isPositive ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {rentabilidade.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          <ActionsMenu
            investmentId={investment.id}
            onEdit={onEdit}
            onDelete={onDelete}
            status={investment.status}
          />
        </div>
      </Card.Content>
    </Card.Root>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors = {
    ativo: 'bg-green-100 text-green-800',
    resgatado: 'bg-gray-100 text-gray-800',
    vencido: 'bg-orange-100 text-orange-800',
  };

  return (
    <span
      className={`px-2 py-1 rounded text-xs font-medium ${colors[status as keyof typeof colors]}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function RiskBadge({ perfilRisco }: { perfilRisco: string }) {
  const colors = {
    conservador: 'bg-blue-100 text-blue-800',
    moderado: 'bg-yellow-100 text-yellow-800',
    arrojado: 'bg-red-100 text-red-800',
  };

  return (
    <span
      className={`px-2 py-1 rounded text-xs font-medium ${colors[perfilRisco as keyof typeof colors]}`}
    >
      {perfilRisco.charAt(0).toUpperCase() + perfilRisco.slice(1)}
    </span>
  );
}

function ActionsMenu({
  investmentId,
  onEdit,
  onDelete,
  status,
}: {
  investmentId: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  status: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-gray-100 rounded-full"
      >
        <MoreVertical className="w-4 h-4 text-gray-500" />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0"
            onClick={() => setIsOpen(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsOpen(false);
              }
            }}
            aria-label="Fechar menu"
          />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-10">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onEdit(investmentId);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <Edit2 className="w-4 h-4" />
                Editar
              </button>
            )}
            {onDelete && status !== 'resgatado' && (
              <button
                type="button"
                onClick={() => {
                  onDelete(investmentId);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
                Deletar
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
