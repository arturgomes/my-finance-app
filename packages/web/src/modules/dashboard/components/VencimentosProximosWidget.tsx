import { Button, Card } from '@my-billings/ui';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { AlertCircle, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVencimentosProximos } from '../../boletos/hooks/useBoletos';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: pt });
};

type Period = 7 | 15 | 30;

export const VencimentosProximosWidget = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>(7);
  const { data, isLoading } = useVencimentosProximos(selectedPeriod);
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card.Root className="p-6">
        <div className="space-y-3 animate-pulse">
          <div className="w-3/4 h-6 bg-gray-200 rounded" />
          <div className="w-1/2 h-4 bg-gray-200 rounded" />
          <div className="space-y-2">
            <div className="h-10 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-200 rounded" />
          </div>
        </div>
      </Card.Root>
    );
  }

  const vencimentos = data?.data || [];

  // if (vencimentos.length === 0) {
  //   return null;
  // }

  const valorTotal = vencimentos.reduce((acc, b) => acc + b.valor, 0);

  const periods: { value: Period; label: string }[] = [
    { value: 7, label: '7 dias' },
    { value: 15, label: '15 dias' },
    { value: 30, label: '30 dias' },
  ];

  return (
    <Card.Root className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-2 items-center">
          <AlertCircle className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-semibold text-gray-900">Boletos a Vencer</h3>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {periods.map((period) => (
          <button
            key={period.value}
            type="button"
            onClick={() => setSelectedPeriod(period.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              selectedPeriod === period.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      <div className="mb-4">
        <p className="text-2xl font-bold text-gray-900">{vencimentos.length} boletos</p>
        <p className="text-sm text-gray-600">Total: {formatCurrency(valorTotal)}</p>
      </div>

      <div className="mb-4 space-y-2">
        {vencimentos.slice(0, 5).map((boleto) => (
          <div
            key={boleto._id}
            className="flex justify-between items-center pb-2 border-b border-gray-200 last:border-0"
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{boleto.descricao}</p>
              <p className="text-xs text-gray-500">{formatDate(boleto.dataVencimento)}</p>
            </div>
            <p className="text-sm font-semibold text-gray-900">{formatCurrency(boleto.valor)}</p>
          </div>
        ))}
      </div>

      {vencimentos.length > 5 && (
        <p className="mb-3 text-xs text-gray-500">+ {vencimentos.length - 5} mais</p>
      )}

      <Button
        variant="outline"
        className="w-full"
        onClick={() => navigate('/boletos?status=pendente')}
      >
        Ver todos os boletos
        <ChevronRight className="ml-2 w-4 h-4" />
      </Button>
    </Card.Root>
  );
};
