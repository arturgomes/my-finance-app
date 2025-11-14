import type {
  ImportacaoFilters,
  ImportacaoResponse,
} from '@my-billings/shared/types/importacao.types';
import { Button } from '@my-billings/ui';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import { Select } from '@/shared/components/ui/Select';
import { useImportHistory } from '../hooks/useImport';

type ImportHistoryProps = {
  onViewDetails: (importacao: ImportacaoResponse) => void;
};

const STATUS_LABELS = {
  processando: 'Processando',
  concluido: 'Concluído',
  erro: 'Erro',
  parcial: 'Parcial',
};

const STATUS_COLORS = {
  processando: 'bg-blue-100 text-blue-800',
  concluido: 'bg-green-100 text-green-800',
  erro: 'bg-red-100 text-red-800',
  parcial: 'bg-yellow-100 text-yellow-800',
};

const TIPO_LABELS = {
  cartao: 'Cartão de Crédito',
  extrato: 'Extrato Bancário',
  boleto: 'Boletos',
};

export const ImportHistory = ({ onViewDetails }: ImportHistoryProps) => {
  const [filters, setFilters] = useState<ImportacaoFilters>({
    limit: 10,
    offset: 0,
  });

  const { data, isLoading, error } = useImportHistory(filters);

  const handleFilterChange = (key: keyof ImportacaoFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      offset: 0, // Reset pagination
    }));
  };

  const handleNextPage = () => {
    setFilters((prev) => ({
      ...prev,
      offset: (prev.offset || 0) + (prev.limit || 10),
    }));
  };

  const handlePrevPage = () => {
    setFilters((prev) => ({
      ...prev,
      offset: Math.max(0, (prev.offset || 0) - (prev.limit || 10)),
    }));
  };

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <p className="text-sm text-red-800">
          Erro ao carregar histórico: {error instanceof Error ? error.message : 'Erro desconhecido'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Tipo"
          value={filters.tipo || ''}
          onChange={(e) => handleFilterChange('tipo', e.target.value)}
          options={[
            { value: '', label: 'Todos' },
            { value: 'cartao', label: 'Cartão de Crédito' },
            { value: 'extrato', label: 'Extrato Bancário' },
            { value: 'boleto', label: 'Boletos' },
          ]}
        />
        <Select
          label="Status"
          value={filters.status || ''}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          options={[
            { value: '', label: 'Todos' },
            { value: 'concluido', label: 'Concluído' },
            { value: 'parcial', label: 'Parcial' },
            { value: 'erro', label: 'Erro' },
            { value: 'processando', label: 'Processando' },
          ]}
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
        </div>
      ) : data?.importacoes && data.importacoes.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Arquivo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Registros
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.importacoes.map((importacao) => (
                  <tr key={importacao._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(importacao.createdAt), "dd/MM/yyyy 'às' HH:mm", {
                        locale: ptBR,
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {TIPO_LABELS[importacao.tipo]}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {importacao.arquivoNome}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[importacao.status]}`}
                      >
                        {STATUS_LABELS[importacao.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex flex-col">
                        <span className="text-green-600 font-medium">
                          {importacao.registrosImportados} importados
                        </span>
                        {importacao.registrosErro > 0 && (
                          <span className="text-red-600 text-xs">
                            {importacao.registrosErro} erros
                          </span>
                        )}
                        {importacao.registrosDuplicados > 0 && (
                          <span className="text-yellow-600 text-xs">
                            {importacao.registrosDuplicados} duplicados
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button size="sm" variant="outline" onClick={() => onViewDetails(importacao)}>
                        Ver Detalhes
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Mostrando {(filters.offset || 0) + 1} a{' '}
              {Math.min((filters.offset || 0) + (filters.limit || 10), data.total)} de {data.total}{' '}
              registros
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handlePrevPage}
                disabled={(filters.offset || 0) === 0}
              >
                Anterior
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleNextPage}
                disabled={(filters.offset || 0) + (filters.limit || 10) >= data.total}
              >
                Próxima
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <p>Nenhuma importação encontrada</p>
          <p className="text-sm mt-1">Comece fazendo upload de um arquivo JSON</p>
        </div>
      )}
    </div>
  );
};
