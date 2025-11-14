import type { Categoria } from '@my-billings/shared/types/categoria.types';
import { Badge, Button, Card } from '@my-billings/ui';

type CategoriaWithMongoId = Omit<Categoria, 'id'> & { _id: string };

type CategoriaListItemProps = {
  categoria: CategoriaWithMongoId;
  onEdit: (categoria: CategoriaWithMongoId) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
  isDeleting: boolean;
  isSettingDefault: boolean;
};

const CategoriaListItem = ({
  categoria,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting,
  isSettingDefault,
}: CategoriaListItemProps) => (
  <Card.Root>
    <Card.Header>
      <div className="flex gap-2 items-center">
        <Card.Title>{categoria.nome}</Card.Title>
        {categoria.padrao && <Badge variant="info">Sistema</Badge>}
        {categoria.isDefault && <Badge variant="success">Padrão</Badge>}
      </div>
    </Card.Header>

    <Card.Content>
      <p className="text-sm text-gray-600">{categoria.descricao}</p>
      <p className="mt-2 text-xs text-gray-400">
        Criada em: {new Date(categoria.createdAt).toLocaleDateString('pt-BR')}
      </p>
    </Card.Content>

    <Card.Footer>
      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => onEdit(categoria)}
          disabled={isDeleting || isSettingDefault}
        >
          Editar
        </Button>
        {!categoria.isDefault && (
          <Button
            variant="outline"
            onClick={() => onSetDefault(categoria._id)}
            disabled={isDeleting || isSettingDefault}
          >
            Definir como Padrão
          </Button>
        )}
        {!categoria.padrao && (
          <Button
            variant="danger"
            onClick={() => onDelete(categoria._id)}
            disabled={isDeleting || isSettingDefault}
          >
            Excluir
          </Button>
        )}
      </div>
    </Card.Footer>
  </Card.Root>
);

type CategoriaListProps = {
  categorias: CategoriaWithMongoId[];
  onEdit: (categoria: CategoriaWithMongoId) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
  isDeleting?: boolean;
  isSettingDefault?: boolean;
};

export const CategoriaList = ({
  categorias,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting = false,
  isSettingDefault = false,
}: CategoriaListProps) => {
  if (categorias.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500">
        <p>Nenhuma categoria encontrada.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {categorias.map((categoria) => (
        <CategoriaListItem
          key={categoria._id}
          categoria={categoria}
          onEdit={onEdit}
          onDelete={onDelete}
          onSetDefault={onSetDefault}
          isDeleting={isDeleting}
          isSettingDefault={isSettingDefault}
        />
      ))}
    </div>
  );
};
