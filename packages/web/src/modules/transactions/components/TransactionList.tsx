import type {
  PaginationMeta,
  Transacao,
  TransacaoFilters,
} from '@my-billings/shared/types/transacao.types';
import { Badge, createColumnHelper, Table } from '@my-billings/ui';
import { CheckCircle, Edit2, Eye, MoreVertical, Trash2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { TransactionDetailsModal } from './TransactionDetailsModal';
import { TransactionFilters } from './TransactionFilters';

type TransactionListProps = {
  transactions: Transacao[];
  pagination?: PaginationMeta;
  filters: TransacaoFilters;
  onFilterChange: (filters: TransacaoFilters) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEfetivar?: (id: string) => void;
  onCancelar?: (id: string) => void;
  isLoading?: boolean;
};

const columnHelper = createColumnHelper<Transacao>();

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};
export const meioPagamentoColor = [
  { name: 'dinheiro', color: '' },
  { name: 'pix', color: '' },
  { name: 'cartao', color: '' },
  { name: 'debito_conta', color: '' },
  { name: 'ted_doc', color: '' },
  { name: 'boleto', color: '' },
  { name: 'saque', color: '' },
];

function formatPaymentType(paymentType: string) {
  return meioPagamentoColor.find((pgto) => pgto.name === paymentType)?.color;
}
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('pt-BR');
};

export function TransactionList({
  transactions,
  pagination,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  onEfetivar,
  onCancelar,
  isLoading,
}: TransactionListProps) {
  const [selectedTransaction, setSelectedTransaction] = useState<Transacao | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  const handleViewDetails = (transaction: Transacao) => {
    setSelectedTransaction(transaction);
    setDetailsModalOpen(true);
  };

  const handlePaginationChange = (state: { pageIndex: number; pageSize: number }) => {
    onFilterChange({
      ...filters,
      page: state.pageIndex + 1,
      limit: state.pageSize,
    });
  };

  const columns = [
    columnHelper.accessor('data', {
      header: 'Data',
      cell: (info) => formatDate(info.getValue()),
    }),
    columnHelper.accessor('descricao', {
      header: 'Descrição',
      cell: (info) => (
        <div className="max-w-xs truncate" title={info.getValue()}>
          {info.getValue()}
        </div>
      ),
    }),
    columnHelper.accessor('tipo', {
      header: 'Tipo',
      cell: (info) => (
        <Badge variant={info.getValue() === 'receita' ? 'success' : 'destructive'}>
          {info.getValue() === 'receita' ? 'Receita' : 'Despesa'}
        </Badge>
      ),
    }),
    columnHelper.accessor('valor', {
      header: 'Valor',
      cell: (info) => {
        const transaction = info.row.original;
        const value = info.getValue();
        const isReceita = transaction.tipo === 'receita';
        return (
          <span className={isReceita ? 'font-medium text-green-600' : 'font-medium text-red-600'}>
            {isReceita ? '+' : '-'} {formatCurrency(Math.abs(value))}
          </span>
        );
      },
    }),
    columnHelper.accessor('meioPagamento', {
      header: 'Meio de Pagamento',
      cell: (info) => (
        <Badge style={{ backgroundColor: formatPaymentType(info) }}>{info.getValue()}</Badge>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Ações',
      cell: ({ row }) => {
        const transaction = row.original;
        const isPendente = transaction.status === 'pendente';
        const isEfetivada = transaction.status === 'efetivada';

        return (
          <Table.ContextMenu.Root
            trigger={
              <button
                type="button"
                className="p-1 rounded hover:bg-gray-100"
                aria-label="Abrir menu"
              >
                <MoreVertical className="w-5 h-5 text-gray-500" />
              </button>
            }
          >
            <Table.ContextMenu.Item
              icon={<Eye className="w-4 h-4" />}
              onClick={() => handleViewDetails(transaction)}
            >
              Detalhes
            </Table.ContextMenu.Item>
            {onEdit && (
              <Table.ContextMenu.Item
                icon={<Edit2 className="w-4 h-4" />}
                onClick={() => onEdit(transaction.id)}
              >
                Editar
              </Table.ContextMenu.Item>
            )}
            {isPendente && onEfetivar && (
              <Table.ContextMenu.Item
                icon={<CheckCircle className="w-4 h-4" />}
                onClick={() => onEfetivar(transaction.id)}
              >
                Efetivar
              </Table.ContextMenu.Item>
            )}
            {isEfetivada && onCancelar && (
              <Table.ContextMenu.Item
                icon={<XCircle className="w-4 h-4" />}
                onClick={() => onCancelar(transaction.id)}
              >
                Cancelar
              </Table.ContextMenu.Item>
            )}
            <Table.ContextMenu.Separator />
            {onDelete && (
              <Table.ContextMenu.Item
                icon={<Trash2 className="w-4 h-4" />}
                onClick={() => onDelete(transaction.id)}
                variant="danger"
              >
                Excluir
              </Table.ContextMenu.Item>
            )}
          </Table.ContextMenu.Root>
        );
      },
    }),
  ];

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-end">
          <TransactionFilters filters={filters} onFilterChange={onFilterChange} />
        </div>

        <Table.Root
          data={transactions}
          columns={columns}
          enableSorting
          enablePagination
          loading={isLoading}
          pageSize={filters.limit ?? 25}
          serverSide={{
            rowCount: pagination?.total ?? 0,
            onPaginationChange: handlePaginationChange,
          }}
        >
          <Table.Header />
          <Table.Body
            loadingState={<Table.Loading rows={5} columns={7} />}
            emptyState={
              <Table.Empty
                title="Nenhuma transação encontrada"
                description="Nenhuma transação corresponde aos filtros selecionados"
              />
            }
          />
          <Table.Footer>
            <Table.Pagination pageSizeOptions={[10, 25, 50, 100]} />
          </Table.Footer>
        </Table.Root>
      </div>

      <TransactionDetailsModal
        transaction={selectedTransaction}
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        onEdit={onEdit}
        onDelete={onDelete}
        onEfetivar={onEfetivar}
        onCancelar={onCancelar}
      />
    </>
  );
}
