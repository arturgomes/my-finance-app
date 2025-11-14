import { Button, Card } from '@my-billings/ui';
import { useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSpendingTrends } from '../hooks/useAnalytics';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const SpendingTrendsWidget = () => {
  const [months, setMonths] = useState<3 | 6 | 12>(6);
  const { data, isLoading } = useSpendingTrends(months);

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
          <Card.Title>Tendências de Gastos</Card.Title>
          <Card.Description>Histórico de receitas e despesas</Card.Description>
        </Card.Header>
        <Card.Content>
          <p className="text-gray-500 text-center py-8">
            Adicione transações para visualizar tendências
          </p>
        </Card.Content>
      </Card.Root>
    );
  }

  return (
    <Card.Root className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Tendências de Gastos</h3>
          <p className="text-sm text-gray-600">Receitas vs Despesas ({months} meses)</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={months === 3 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMonths(3)}
          >
            3m
          </Button>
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

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
            <Legend />
            <Line
              type="monotone"
              dataKey="receitas"
              stroke="#10b981"
              strokeWidth={2}
              name="Receitas"
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="despesas"
              stroke="#ef4444"
              strokeWidth={2}
              name="Despesas"
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="saldo"
              stroke="#3b82f6"
              strokeWidth={2}
              name="Saldo"
              strokeDasharray="5 5"
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-4">
        {data.length > 0 && (
          <>
            <div className="text-center">
              <p className="text-xs text-gray-500">Receitas Médias</p>
              <p className="text-lg font-semibold text-green-600">
                {formatCurrency(data.reduce((sum, d) => sum + d.receitas, 0) / data.length)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Despesas Médias</p>
              <p className="text-lg font-semibold text-red-600">
                {formatCurrency(data.reduce((sum, d) => sum + d.despesas, 0) / data.length)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Saldo Médio</p>
              <p className="text-lg font-semibold text-blue-600">
                {formatCurrency(data.reduce((sum, d) => sum + d.saldo, 0) / data.length)}
              </p>
            </div>
          </>
        )}
      </div>
    </Card.Root>
  );
};
