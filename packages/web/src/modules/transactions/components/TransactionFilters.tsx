import type {
  MeioPagamento,
  StatusTransacao,
  TipoTransacao,
  TransacaoFilters,
} from '@my-billings/shared/types/transacao.types';
import {
  MEIO_PAGAMENTO_LABELS,
  STATUS_TRANSACAO_LABELS,
  TIPO_TRANSACAO_LABELS,
} from '@my-billings/shared/types/transacao.types';
import { Button } from '@my-billings/ui';
import { Filter, X } from 'lucide-react';
import { useState } from 'react';
import { useCartoes } from '../../cartoes/hooks/useCartoes';
import { useContas } from '../../contas/hooks/useContas';

type TransactionFiltersProps = {
  filters: TransacaoFilters;
  onFilterChange: (filters: TransacaoFilters) => void;
};

export function TransactionFilters({ filters, onFilterChange }: TransactionFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: contasData } = useContas();
  const { data: cartoesData } = useCartoes();

  const contas = contasData ?? [];
  const cartoes = cartoesData ?? [];

  const activeFilterCount = Object.values(filters).filter((v) => v !== undefined).length;

  const clearFilters = () => {
    onFilterChange({});
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant={activeFilterCount > 0 ? 'primary' : 'outline'}
      >
        <Filter className="w-4 h-4 mr-2" />
        Filtros
        {activeFilterCount > 0 && (
          <span className="ml-2 px-2 py-0.5 text-xs bg-white text-blue-600 rounded-full">
            {activeFilterCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={handleClose}
            onKeyDown={(e) => e.key === 'Escape' && handleClose()}
          />
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Filtros</h3>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Limpar
                </button>
              )}
            </div>

            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              <div>
                <label
                  htmlFor="filterTipo"
                  className="block text-sm font-medium mb-1 text-gray-700"
                >
                  Tipo
                </label>
                <select
                  id="filterTipo"
                  value={filters.tipo ?? ''}
                  onChange={(e) =>
                    onFilterChange({
                      ...filters,
                      tipo: (e.target.value || undefined) as TipoTransacao | undefined,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  {Object.entries(TIPO_TRANSACAO_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filterMeioPagamento"
                  className="block text-sm font-medium mb-1 text-gray-700"
                >
                  Meio de Pagamento
                </label>
                <select
                  id="filterMeioPagamento"
                  value={filters.meioPagamento ?? ''}
                  onChange={(e) =>
                    onFilterChange({
                      ...filters,
                      meioPagamento: (e.target.value || undefined) as MeioPagamento | undefined,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  {Object.entries(MEIO_PAGAMENTO_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filterStatus"
                  className="block text-sm font-medium mb-1 text-gray-700"
                >
                  Status
                </label>
                <select
                  id="filterStatus"
                  value={filters.status ?? ''}
                  onChange={(e) =>
                    onFilterChange({
                      ...filters,
                      status: (e.target.value || undefined) as StatusTransacao | undefined,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  {Object.entries(STATUS_TRANSACAO_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filterContaId"
                  className="block text-sm font-medium mb-1 text-gray-700"
                >
                  Conta
                </label>
                <select
                  id="filterContaId"
                  value={filters.contaId ?? ''}
                  onChange={(e) =>
                    onFilterChange({
                      ...filters,
                      contaId: e.target.value || undefined,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todas</option>
                  {contas.map((conta) => (
                    <option key={conta._id} value={conta._id}>
                      {conta.nome}
                      {conta.banco ? ` - ${conta.banco}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filterCartaoId"
                  className="block text-sm font-medium mb-1 text-gray-700"
                >
                  Cartão
                </label>
                <select
                  id="filterCartaoId"
                  value={filters.cartaoId ?? ''}
                  onChange={(e) =>
                    onFilterChange({
                      ...filters,
                      cartaoId: e.target.value || undefined,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  {cartoes.map((cartao) => (
                    <option key={cartao._id} value={cartao._id}>
                      {cartao.nome} •••• {cartao.ultimosDigitos}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filterDataInicio"
                  className="block text-sm font-medium mb-1 text-gray-700"
                >
                  Período
                </label>
                <div className="space-y-2">
                  <input
                    id="filterDataInicio"
                    type="date"
                    value={filters.dataInicio ?? ''}
                    onChange={(e) =>
                      onFilterChange({
                        ...filters,
                        dataInicio: e.target.value || undefined,
                      })
                    }
                    placeholder="Data inicial"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="date"
                    value={filters.dataFim ?? ''}
                    onChange={(e) =>
                      onFilterChange({
                        ...filters,
                        dataFim: e.target.value || undefined,
                      })
                    }
                    placeholder="Data final"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
