import type { Categoria, CreateCategoriaRequest } from '@my-billings/shared/types/categoria.types';
import { Card, PageHeader } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import { CategoriaForm } from '../modules/categorias/components/CategoriaForm';
import { CategoriaTable } from '../modules/categorias/components/CategoriaTable';
import {
  useCategorias,
  useCreateCategoria,
  useDeleteCategoria,
  useSetDefaultCategoria,
  useUpdateCategoria,
} from '../modules/categorias/hooks/useCategorias';
import { AppLayout } from '../shared/components/layout';
import { Sheet } from '../shared/components/layout/Sheet';

type CategoriaWithMongoId = Omit<Categoria, 'id'> & { _id: string };

export function CategoriasPage() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState<CategoriaWithMongoId | null>(null);
  const currentNav = useCurrentNavigation();
  const toast = useToast();

  const { data: categoriasData, isLoading } = useCategorias();
  const createMutation = useCreateCategoria();
  const updateMutation = useUpdateCategoria();
  const deleteMutation = useDeleteCategoria();
  const setDefaultMutation = useSetDefaultCategoria();

  const handleSubmit = async (data: CreateCategoriaRequest) => {
    try {
      if (editingCategoria) {
        await updateMutation.mutateAsync({ id: editingCategoria._id, data });
        toast.success({
          title: 'Categoria atualizada!',
          description: 'A categoria foi atualizada com sucesso.',
        });
      } else {
        await createMutation.mutateAsync(data);
        toast.success({
          title: 'Categoria criada!',
          description: 'A categoria foi criada com sucesso.',
        });
      }
      setIsSheetOpen(false);
      setEditingCategoria(null);
    } catch (error) {
      toast.error({
        title: 'Erro ao salvar categoria',
        description:
          error instanceof Error ? error.message : 'Verifique os dados e tente novamente.',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        'Deseja realmente deletar esta categoria? As transações serão movidas para "Não Categorizado".'
      )
    ) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Categoria deletada!',
        description: 'A categoria foi deletada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar categoria',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  const handleEdit = (categoria: CategoriaWithMongoId) => {
    setEditingCategoria(categoria);
    setIsSheetOpen(true);
  };

  const handleCancel = () => {
    setIsSheetOpen(false);
    setEditingCategoria(null);
  };

  const handleNewCategoria = () => {
    setEditingCategoria(null);
    setIsSheetOpen(true);
  };

  const handleLimitReached = (message: string) => {
    toast.warning({
      title: 'Limite atingido',
      description: message,
    });
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultMutation.mutateAsync(id);
      toast.success({
        title: 'Categoria padrão definida!',
        description: 'A categoria padrão foi atualizada com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao definir categoria padrão',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  return (
    <AppLayout>
      <Sheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title={editingCategoria ? 'Editar Categoria' : 'Nova Categoria'}
      >
        <CategoriaForm
          categoria={editingCategoria || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          disabled={createMutation.isPending || updateMutation.isPending}
        />
      </Sheet>

      <div className="space-y-6">
        <PageHeader>
          <Breadcrumbs />

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Categorias'}</PageHeader.Title>
            <PageHeader.Action>
              <LimitGuardedButton
                resource="categories"
                onClick={handleNewCategoria}
                onLimitReached={handleLimitReached}
              >
                <Plus className="mr-2 w-4 h-4" />
                Nova Categoria
              </LimitGuardedButton>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        <Card.Root>
          <Card.Content>
            <CategoriaTable
              categorias={categoriasData?.data ?? []}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
              isDeleting={deleteMutation.isPending}
              isSettingDefault={setDefaultMutation.isPending}
              isLoading={isLoading}
            />
          </Card.Content>
        </Card.Root>
      </div>
    </AppLayout>
  );
}
