import { Button, Card } from '@my-billings/ui';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNetWorthHistory } from '../hooks/useAnalytics';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const NetWorthTrendWidget = () => {
  const [months, setMonths] = useState<6 | 12>(6);
  const { data, isLoading } = useNetWorthHistory(months);

  if (isLoading) {
    return (
      <Card.Root className="p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-gray-200 rounded w-1/2" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </Card.Root>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card.Root className="p-6">
        <Card.Header>
          <Card.Title>Evolução do Patrimônio</Card.Title>
          <Card.Description>Histórico de patrimônio líquido</Card.Description>
        </Card.Header>
        <Card.Content>
          <p className="text-gray-500 text-center py-8">
            Dados insuficientes para calcular evolução
          </p>
        </Card.Content>
      </Card.Root>
    );
  }

  const atual = data[data.length - 1]?.valor || 0;
  const anterior = data[data.length - 2]?.valor || 0;
  const variacao = atual - anterior;
  const percentualVariacao = anterior !== 0 ? (variacao / Math.abs(anterior)) * 100 : 0;
  const isPositive = variacao >= 0;

  return (
    <Card.Root className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Evolução do Patrimônio</h3>
          <p className="text-sm text-gray-600">Patrimônio líquido ({months} meses)</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={months === 6 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMonths(6)}
          >
            6m
          </Button>
          <Button
            variant={months === 12 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMonths(12)}
          >
            12m
          </Button>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-4">
        <div>
          <p className="text-sm text-gray-500">Patrimônio Atual</p>
          <p className={`text-2xl font-bold ${atual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(atual)}
          </p>
        </div>

        {data.length >= 2 && (
          <div className="flex items-center gap-2">
            {isPositive ? (
              <TrendingUp className="h-5 w-5 text-green-600" />
            ) : (
              <TrendingDown className="h-5 w-5 text-red-600" />
            )}
            <div>
              <p className="text-sm text-gray-500">Variação</p>
              <p
                className={`text-sm font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}
              >
                {isPositive ? '+' : ''}
                {formatCurrency(variacao)} ({percentualVariacao.toFixed(1)}%)
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={formatCurrency} />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              labelStyle={{ color: '#374151' }}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
              }}
            />
            <Area
              type="monotone"
              dataKey="valor"
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorNetWorth)"
              name="Patrimônio"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card.Root>
  );
};
