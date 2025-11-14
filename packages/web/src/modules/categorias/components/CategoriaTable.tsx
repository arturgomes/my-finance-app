import type { Categoria } from '@my-billings/shared/types/categoria.types';
import { Badge, createColumnHelper, Table } from '@my-billings/ui';
import { CheckCircle, Edit2, MoreVertical, Star, Trash2 } from 'lucide-react';

type CategoriaWithMongoId = Omit<Categoria, 'id'> & { _id: string };

type CategoriaTableProps = {
  categorias: CategoriaWithMongoId[];
  onEdit: (categoria: CategoriaWithMongoId) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
  isDeleting?: boolean;
  isSettingDefault?: boolean;
  isLoading?: boolean;
};

const columnHelper = createColumnHelper<CategoriaWithMongoId>();

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('pt-BR');
};

export function CategoriaTable({
  categorias,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting = false,
  isSettingDefault = false,
  isLoading = false,
}: CategoriaTableProps) {
  const columns = [
    columnHelper.accessor('nome', {
      header: 'Nome',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{info.getValue()}</span>
        </div>
      ),
    }),
    columnHelper.accessor('descricao', {
      header: 'Descrição',
      cell: (info) => (
        <div className="max-w-md truncate text-gray-600" title={info.getValue()}>
          {info.getValue()}
        </div>
      ),
    }),
    columnHelper.display({
      id: 'badges',
      header: 'Tipo',
      cell: ({ row }) => {
        const categoria = row.original;
        return (
          <div className="flex gap-2">
            {categoria.padrao && <Badge variant="info">Sistema</Badge>}
            {categoria.isDefault && (
              <Badge variant="success">
                <Star className="h-3 w-3 mr-1" />
                Padrão
              </Badge>
            )}
            {!categoria.padrao && !categoria.isDefault && (
              <Badge variant="secondary">Personalizada</Badge>
            )}
          </div>
        );
      },
    }),
    columnHelper.accessor('createdAt', {
      header: 'Criada em',
      cell: (info) => <span className="text-sm text-gray-600">{formatDate(info.getValue())}</span>,
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Ações',
      cell: ({ row }) => {
        const categoria = row.original;

        return (
          <Table.ContextMenu.Root
            trigger={
              <button
                type="button"
                className="rounded p-1 hover:bg-gray-100"
                aria-label="Abrir menu"
              >
                <MoreVertical className="h-5 w-5 text-gray-500" />
              </button>
            }
          >
            <Table.ContextMenu.Item
              icon={<Edit2 className="h-4 w-4" />}
              onClick={() => onEdit(categoria)}
              disabled={isDeleting || isSettingDefault}
            >
              Editar
            </Table.ContextMenu.Item>

            {!categoria.isDefault && (
              <Table.ContextMenu.Item
                icon={<CheckCircle className="h-4 w-4" />}
                onClick={() => onSetDefault(categoria._id)}
                disabled={isDeleting || isSettingDefault}
              >
                Definir como Padrão
              </Table.ContextMenu.Item>
            )}

            {!categoria.padrao && (
              <>
                <Table.ContextMenu.Separator />
                <Table.ContextMenu.Item
                  icon={<Trash2 className="h-4 w-4" />}
                  onClick={() => onDelete(categoria._id)}
                  variant="danger"
                  disabled={isDeleting || isSettingDefault}
                >
                  Excluir
                </Table.ContextMenu.Item>
              </>
            )}
          </Table.ContextMenu.Root>
        );
      },
    }),
  ];

  return (
    <Table.Root data={categorias} columns={columns} enableSorting loading={isLoading}>
      <Table.Header />
      <Table.Body
        loadingState={<Table.Loading rows={5} columns={5} />}
        emptyState={
          <Table.Empty
            title="Nenhuma categoria encontrada"
            description="Nenhuma categoria cadastrada ainda. Crie sua primeira categoria!"
          />
        }
      />
    </Table.Root>
  );
}
