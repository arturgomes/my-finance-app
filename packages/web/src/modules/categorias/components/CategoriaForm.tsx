import type { Categoria, CreateCategoriaRequest } from '@my-billings/shared/types/categoria.types';
import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { Input } from '@/shared/components/ui/Input';
import { Textarea } from '@/shared/components/ui/Textarea';

type CategoriaWithMongoId = Omit<Categoria, 'id'> & { _id: string };

type CategoriaFormProps = {
  categoria?: Categoria | CategoriaWithMongoId;
  onSubmit: (data: CreateCategoriaRequest) => void;
  onCancel: () => void;
  disabled?: boolean;
};

export const CategoriaForm = ({ categoria, onSubmit, onCancel, disabled }: CategoriaFormProps) => {
  const [nome, setNome] = useState(categoria?.nome || '');
  const [descricao, setDescricao] = useState(categoria?.descricao || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ nome, descricao });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="nome"
        label="Nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        required
        maxLength={100}
        placeholder="Ex: Alimentação, Transporte..."
      />

      <Textarea
        id="descricao"
        label="Descrição"
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        required
        maxLength={500}
        rows={4}
        placeholder="Descreva o tipo de despesa desta categoria..."
      />

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={disabled}>
          Cancelar
        </Button>
        <Button type="submit" disabled={disabled}>
          {categoria ? 'Atualizar' : 'Criar'}
        </Button>
      </div>
    </form>
  );
};
