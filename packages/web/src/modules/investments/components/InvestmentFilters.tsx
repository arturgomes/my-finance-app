import type {
  InvestimentoFilters,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
} from '@my-billings/shared/types/investimento.types';
import { Select } from '@my-billings/ui';
import {
  PERFIL_RISCO_OPTIONS,
  STATUS_INVESTIMENTO_OPTIONS,
  TIPO_INVESTIMENTO_OPTIONS,
} from '../constants/investment-options';

type InvestmentFiltersProps = {
  filters: InvestimentoFilters;
  onFilterChange: (filters: InvestimentoFilters) => void;
};

export function InvestmentFilters({ filters, onFilterChange }: InvestmentFiltersProps) {
  const tipoItems = [{ label: 'Todos os tipos', value: 'all' }, ...TIPO_INVESTIMENTO_OPTIONS];

  const statusItems = [{ label: 'Todos', value: 'all' }, ...STATUS_INVESTIMENTO_OPTIONS];

  const perfilItems = [{ label: 'Todos', value: 'all' }, ...PERFIL_RISCO_OPTIONS];

  return (
    <div className="flex gap-4">
      <div>
        <Select.Root
          items={tipoItems}
          value={filters.tipoInvestimento ? [filters.tipoInvestimento] : ['all']}
          onValueChange={(details) => {
            const value = details.value[0];
            const newFilters = { ...filters };
            if (value === 'all') {
              delete newFilters.tipoInvestimento;
            } else {
              newFilters.tipoInvestimento = value as TipoInvestimento;
            }
            onFilterChange(newFilters);
          }}
        >
          <Select.Label>Tipo</Select.Label>
          <Select.HiddenSelect />
          <Select.Trigger placeholder="Todos os tipos" className="w-48" />
          <Select.Content>
            {tipoItems.map((item) => (
              <Select.Item key={item.value} item={item}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>

      <div>
        <Select.Root
          items={statusItems}
          value={filters.status ? [filters.status] : ['all']}
          onValueChange={(details) => {
            const value = details.value[0];
            const newFilters = { ...filters };
            if (value === 'all') {
              delete newFilters.status;
            } else {
              newFilters.status = value as StatusInvestimento;
            }
            onFilterChange(newFilters);
          }}
        >
          <Select.Label>Status</Select.Label>
          <Select.HiddenSelect />
          <Select.Trigger placeholder="Todos" className="w-40" />
          <Select.Content>
            {statusItems.map((item) => (
              <Select.Item key={item.value} item={item}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>

      <div>
        <Select.Root
          items={perfilItems}
          value={filters.perfilRisco ? [filters.perfilRisco] : ['all']}
          onValueChange={(details) => {
            const value = details.value[0];
            const newFilters = { ...filters };
            if (value === 'all') {
              delete newFilters.perfilRisco;
            } else {
              newFilters.perfilRisco = value as PerfilRisco;
            }
            onFilterChange(newFilters);
          }}
        >
          <Select.Label>Perfil de Risco</Select.Label>
          <Select.HiddenSelect />
          <Select.Trigger placeholder="Todos" className="w-40" />
          <Select.Content>
            {perfilItems.map((item) => (
              <Select.Item key={item.value} item={item}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>
    </div>
  );
}
