import { formatCurrency } from '@my-billings/shared';
import { Button } from '@my-billings/ui';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { type Parcela, usePagarParcela, useParcelas } from '../hooks/useEmprestimos';

type ParcelasListProps = {
  emprestimoId: string;
};

const getStatusLabel = (status: Parcela['status']) => {
  const labels = {
    pendente: 'Pendente',
    paga: 'Paga',
    atrasada: 'Atrasada',
  };
  return labels[status];
};

const getStatusColor = (status: Parcela['status']) => {
  const colors = {
    pendente: 'bg-yellow-100 text-yellow-800',
    paga: 'bg-green-100 text-green-800',
    atrasada: 'bg-red-100 text-red-800',
  };
  return colors[status];
};

type ParcelaItemProps = {
  parcela: Parcela;
  onPagar: (parcelaId: string) => void;
  isPaying: boolean;
};

const ParcelaItem = ({ parcela, onPagar, isPaying }: ParcelaItemProps) => {
  const dataVencimento = new Date(parcela.dataVencimento).toLocaleDateString('pt-BR');
  const dataPagamento = parcela.dataPagamento
    ? new Date(parcela.dataPagamento).toLocaleDateString('pt-BR')
    : null;

  return (
    <div className="border rounded-lg p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold">Parcela #{parcela.numero}</h4>
            <span className={`text-xs px-2 py-1 rounded ${getStatusColor(parcela.status)}`}>
              {getStatusLabel(parcela.status)}
            </span>
          </div>
          <p className="text-sm text-gray-600">Vencimento: {dataVencimento}</p>
          {dataPagamento && <p className="text-sm text-green-600">Pago em: {dataPagamento}</p>}
        </div>
        {parcela.status === 'pendente' && (
          <Button
            variant="primary"
            onClick={() => onPagar(parcela._id)}
            disabled={isPaying}
            size="sm"
          >
            Pagar
          </Button>
        )}
        {parcela.status === 'atrasada' && (
          <Button
            variant="danger"
            onClick={() => onPagar(parcela._id)}
            disabled={isPaying}
            size="sm"
          >
            Pagar (Atrasada)
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-gray-500">Valor Total</p>
          <p className="font-semibold">{formatCurrency(parcela.valor)}</p>
        </div>
        <div>
          <p className="text-gray-500">Principal</p>
          <p className="font-semibold text-blue-600">{formatCurrency(parcela.valorPrincipal)}</p>
        </div>
        <div>
          <p className="text-gray-500">Juros</p>
          <p className="font-semibold text-orange-600">{formatCurrency(parcela.valorJuros)}</p>
        </div>
      </div>
    </div>
  );
};

export const ParcelasList = ({ emprestimoId }: ParcelasListProps) => {
  const { data: parcelas, isLoading, error } = useParcelas(emprestimoId);
  const pagarMutation = usePagarParcela();
  const [payingParcelaId, setPayingParcelaId] = useState<string | null>(null);
  const toast = useToast();

  const handlePagar = async (parcelaId: string) => {
    if (!window.confirm('Confirma o pagamento desta parcela?')) {
      return;
    }

    setPayingParcelaId(parcelaId);
    try {
      await pagarMutation.mutateAsync({ parcelaId });
      toast.success({
        title: 'Parcela paga!',
        description: 'A parcela foi marcada como paga com sucesso.',
      });
    } catch (error) {
      toast.error({
        title: 'Erro ao pagar parcela',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    } finally {
      setPayingParcelaId(null);
    }
  };

  if (isLoading) {
    return <p>Carregando parcelas...</p>;
  }

  if (error) {
    return <p className="text-red-600">Erro ao carregar parcelas.</p>;
  }

  if (!parcelas || parcelas.length === 0) {
    return <p className="text-gray-500">Nenhuma parcela encontrada.</p>;
  }

  const totalPago = parcelas
    .filter((p) => p.status === 'paga')
    .reduce((sum, p) => sum + p.valor, 0);

  const totalJuros = parcelas
    .filter((p) => p.status === 'paga')
    .reduce((sum, p) => sum + p.valorJuros, 0);

  const parcelasPagas = parcelas.filter((p) => p.status === 'paga').length;
  const parcelasPendentes = parcelas.filter(
    (p) => p.status === 'pendente' || p.status === 'atrasada'
  ).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
        <div>
          <p className="text-xs text-gray-500">Parcelas Pagas</p>
          <p className="font-semibold text-green-600">
            {parcelasPagas} / {parcelas.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Parcelas Pendentes</p>
          <p className="font-semibold text-orange-600">{parcelasPendentes}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Total Pago</p>
          <p className="font-semibold">{formatCurrency(totalPago)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Total de Juros Pagos</p>
          <p className="font-semibold text-orange-600">{formatCurrency(totalJuros)}</p>
        </div>
      </div>

      <div className="grid gap-3">
        {parcelas.map((parcela) => (
          <ParcelaItem
            key={parcela._id}
            parcela={parcela}
            onPagar={handlePagar}
            isPaying={pagarMutation.isPending && payingParcelaId === parcela._id}
          />
        ))}
      </div>
    </div>
  );
};
