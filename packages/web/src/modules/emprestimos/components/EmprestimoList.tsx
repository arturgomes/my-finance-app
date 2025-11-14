import type { Emprestimo, StatusEmprestimo } from '@my-billings/ui';
import { Card, EmprestimoCard, Sheet } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Select } from '@/shared/components/ui/Select';
import { useDeleteEmprestimo, useEmprestimos } from '../hooks/useEmprestimos';
import { EmprestimoForm } from './EmprestimoForm';
import { ParcelasList } from './ParcelasList';

type EmprestimoListItemProps = {
  emprestimo: Emprestimo;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onViewParcelas: (id: string) => void;
  isDeleting: boolean;
};

const EmprestimoListItem = ({
  emprestimo,
  onEdit,
  onDelete,
  onViewParcelas,
  isDeleting,
}: EmprestimoListItemProps) => (
  <EmprestimoCard.Root emprestimo={emprestimo}>
    <EmprestimoCard.Header>
      <EmprestimoCard.Title />
      <EmprestimoCard.Badge />
    </EmprestimoCard.Header>

    <EmprestimoCard.Body>
      <EmprestimoCard.Details />
    </EmprestimoCard.Body>

    <EmprestimoCard.Footer>
      <div />
      <EmprestimoCard.Actions
        onViewParcelas={onViewParcelas}
        onEdit={onEdit}
        onDelete={onDelete}
        isDeleting={isDeleting}
      />
    </EmprestimoCard.Footer>
  </EmprestimoCard.Root>
);

type StatusFilterProps = {
  value: StatusEmprestimo | undefined;
  onChange: (status: StatusEmprestimo | undefined) => void;
};

const StatusFilter = ({ value, onChange }: StatusFilterProps) => (
  <div className="flex gap-4 items-center">
    <Select
      label="Filtrar por status"
      value={value || 'todos'}
      onChange={(e) => {
        const newValue = e.target.value;
        onChange(newValue === 'todos' ? undefined : (newValue as StatusEmprestimo));
      }}
    >
      <option value="todos">Todos</option>
      <option value="ativo">Ativo</option>
      <option value="quitado">Quitado</option>
      <option value="atrasado">Atrasado</option>
    </Select>
  </div>
);

export const EmprestimoList = () => {
  const [statusFilter, setStatusFilter] = useState<StatusEmprestimo | undefined>(undefined);
  const { data: emprestimos, isLoading, error } = useEmprestimos(statusFilter);
  const deleteMutation = useDeleteEmprestimo();
  const [editingEmprestimo, setEditingEmprestimo] = useState<Emprestimo | null>(null);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [viewingParcelasId, setViewingParcelasId] = useState<string | null>(null);
  const [isParcelasSheetOpen, setIsParcelasSheetOpen] = useState(false);
  const toast = useToast();

  const handleDelete = async (id: string) => {
    if (
      !window.confirm('Tem certeza que deseja deletar este empréstimo e todas as suas parcelas?')
    ) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      toast.success({
        title: 'Empréstimo deletado!',
        description: 'O empréstimo e suas parcelas foram deletados com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao deletar empréstimo',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  const handleEditClick = (id: string) => {
    const emprestimo = emprestimos?.find((e) => e._id === id);
    if (emprestimo) {
      setEditingEmprestimo(emprestimo);
      setIsEditSheetOpen(true);
    }
  };

  const handleCloseEditSheet = () => {
    setIsEditSheetOpen(false);
    setEditingEmprestimo(null);
  };

  const handleEditSheetOpenChange = (details: { open: boolean }) => {
    setIsEditSheetOpen(details.open);
    if (!details.open) {
      setEditingEmprestimo(null);
    }
  };

  const handleViewParcelas = (id: string) => {
    setViewingParcelasId(id);
    setIsParcelasSheetOpen(true);
  };

  const handleParcelasSheetOpenChange = (details: { open: boolean }) => {
    setIsParcelasSheetOpen(details.open);
    if (!details.open) {
      setViewingParcelasId(null);
    }
  };

  if (isLoading) {
    return <p>Carregando empréstimos...</p>;
  }

  if (error) {
    return <p className="text-red-600">Erro ao carregar empréstimos.</p>;
  }

  const viewingEmprestimo = emprestimos?.find((e) => e._id === viewingParcelasId);

  return (
    <>
      <div className="space-y-4">
        <Card.Root>
          <Card.Content>
            <StatusFilter value={statusFilter} onChange={setStatusFilter} />
          </Card.Content>
        </Card.Root>

        {!emprestimos || emprestimos.length === 0 ? (
          <p className="text-gray-500">Nenhum empréstimo encontrado.</p>
        ) : (
          <div className="space-y-2">
            {emprestimos.map((emprestimo) => (
              <EmprestimoListItem
                key={emprestimo._id}
                emprestimo={emprestimo}
                onEdit={handleEditClick}
                onDelete={handleDelete}
                onViewParcelas={handleViewParcelas}
                isDeleting={deleteMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>

      <Sheet.Root open={isEditSheetOpen} onOpenChange={handleEditSheetOpenChange}>
        <Sheet.Portal>
          <Sheet.Overlay />
          <Sheet.Content side="right" className="w-[400px] sm:w-[540px]">
            <Sheet.Close />
            <Sheet.Header>
              <Sheet.Title>Editar Empréstimo</Sheet.Title>
              <Sheet.Description>Atualize as informações do empréstimo</Sheet.Description>
            </Sheet.Header>

            <Sheet.Body>
              {editingEmprestimo && (
                <EmprestimoForm
                  emprestimo={editingEmprestimo}
                  onSuccess={handleCloseEditSheet}
                  onCancel={handleCloseEditSheet}
                />
              )}
            </Sheet.Body>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>

      <Sheet.Root open={isParcelasSheetOpen} onOpenChange={handleParcelasSheetOpenChange}>
        <Sheet.Portal>
          <Sheet.Overlay />
          <Sheet.Content side="right" className="w-[500px] sm:w-[700px]">
            <Sheet.Close />
            <Sheet.Header>
              <Sheet.Title>{viewingEmprestimo?.descricao}</Sheet.Title>
              <Sheet.Description>Parcelas do Empréstimo</Sheet.Description>
            </Sheet.Header>

            <Sheet.Body>
              {viewingParcelasId && <ParcelasList emprestimoId={viewingParcelasId} />}
            </Sheet.Body>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>
    </>
  );
};
