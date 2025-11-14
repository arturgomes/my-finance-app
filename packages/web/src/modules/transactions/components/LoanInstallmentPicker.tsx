import type { CreateTransacaoRequest } from '@my-billings/shared/types/transacao.types';
import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { Select } from '@/shared/components/ui/Select';
import { useEmprestimos } from '../../emprestimos/hooks/useEmprestimos';

type Emprestimo = {
  _id: string;
  descricao: string;
  numeroParcelas: number;
  status: string;
};

type Parcela = {
  _id: string;
  numero: number;
  valor: number;
  dataVencimento: string;
  status: string;
};

type LoanInstallmentPickerProps = {
  onSelect: (defaults: Partial<CreateTransacaoRequest>, parcelaId: string) => void;
  onCancel: () => void;
  categoriaEmprestimosId?: string;
};

export function LoanInstallmentPicker({
  onSelect,
  onCancel,
  categoriaEmprestimosId,
}: LoanInstallmentPickerProps) {
  const { data: emprestimosData, isLoading: isLoadingEmprestimos } = useEmprestimos('ativo');
  const [selectedEmprestimoId, setSelectedEmprestimoId] = useState<string>('');
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [isLoadingParcelas, setIsLoadingParcelas] = useState(false);
  const [selectedParcelaId, setSelectedParcelaId] = useState<string>('');

  const emprestimos = (emprestimosData || []) as Emprestimo[];

  const emprestimoOptions = emprestimos.map((emp) => ({
    value: emp._id,
    label: `${emp.descricao} (${emp.numeroParcelas}x)`,
  }));

  const handleEmprestimoChange = async (emprestimoId: string) => {
    setSelectedEmprestimoId(emprestimoId);
    setSelectedParcelaId('');
    setIsLoadingParcelas(true);

    try {
      const response = await fetch(`/api/emprestimos/${emprestimoId}/parcelas`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao carregar parcelas');
      }

      const data = await response.json();
      const parcelasPendentes = data.data.filter((p: Parcela) => p.status === 'pendente');
      setParcelas(parcelasPendentes);
    } catch (_error) {
      setParcelas([]);
    } finally {
      setIsLoadingParcelas(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedParcelaId || !selectedEmprestimoId) {
      return;
    }

    const emprestimo = emprestimos.find((e) => e._id === selectedEmprestimoId);
    const parcela = parcelas.find((p) => p._id === selectedParcelaId);

    if (!emprestimo || !parcela) {
      return;
    }

    const defaults: Partial<CreateTransacaoRequest> = {
      descricao: `Parcela ${parcela.numero}/${emprestimo.numeroParcelas} - ${emprestimo.descricao}`,
      valor: parcela.valor,
      data: new Date().toISOString().split('T')[0],
      tipo: 'despesa',
      meioPagamento: 'debito_conta',
      categoriaId: categoriaEmprestimosId || '',
      recorrente: false,
      parcelada: false,
      tags: ['empréstimo', emprestimo.descricao],
    };

    onSelect(defaults, parcela._id);
  };

  const parcelaOptions = parcelas.map((parcela) => ({
    value: parcela._id,
    label: `Parcela ${parcela.numero} - R$ ${parcela.valor.toFixed(2)} (Venc: ${new Date(parcela.dataVencimento).toLocaleDateString('pt-BR')})`,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Selecionar Empréstimo</h3>
        <p className="text-sm text-gray-600 mb-4">
          Escolha o empréstimo e a parcela que deseja pagar
        </p>
      </div>

      <Select
        id="emprestimo"
        label="Empréstimo"
        value={selectedEmprestimoId}
        onChange={(e) => handleEmprestimoChange(e.target.value)}
        options={emprestimoOptions}
        placeholder="Selecione um empréstimo..."
        disabled={isLoadingEmprestimos}
      />

      {selectedEmprestimoId && (
        <Select
          id="parcela"
          label="Parcela"
          value={selectedParcelaId}
          onChange={(e) => setSelectedParcelaId(e.target.value)}
          options={parcelaOptions}
          placeholder={
            isLoadingParcelas
              ? 'Carregando parcelas...'
              : parcelas.length === 0
                ? 'Nenhuma parcela pendente'
                : 'Selecione uma parcela...'
          }
          disabled={isLoadingParcelas || parcelas.length === 0}
        />
      )}

      <div className="flex gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button
          type="button"
          onClick={handleConfirm}
          disabled={!selectedParcelaId}
          className="flex-1"
        >
          Confirmar
        </Button>
      </div>
    </div>
  );
}
