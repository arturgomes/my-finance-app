import type {
  Investimento,
  InvestimentoFilters,
} from '@my-billings/shared/types/investimento.types';
import { InvestmentCard } from './InvestmentCard';
import { InvestmentFilters } from './InvestmentFilters';

type InvestmentListProps = {
  investments: Investimento[];
  filters: InvestimentoFilters;
  onFilterChange: (filters: InvestimentoFilters) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  isLoading?: boolean;
};

export function InvestmentList({
  investments,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  isLoading,
}: InvestmentListProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <InvestmentFilters filters={filters} onFilterChange={onFilterChange} />
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-gray-500">Carregando...</div>
      ) : investments.length === 0 ? (
        <div className="py-8 text-center text-gray-500">Nenhum investimento encontrado</div>
      ) : (
        <div className="space-y-2">
          {investments.map((investment) => (
            <InvestmentCard
              key={investment.id}
              investment={investment}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
