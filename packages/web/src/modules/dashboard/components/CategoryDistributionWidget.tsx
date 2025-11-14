import { Card } from '@my-billings/ui';
import { useNavigate } from 'react-router-dom';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useCategoryDistribution } from '../hooks/useAnalytics';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const CategoryDistributionWidget = () => {
  const hoje = new Date();
  const { data, isLoading } = useCategoryDistribution(hoje.getMonth() + 1, hoje.getFullYear());
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card.Root className="p-6">
        <div className="space-y-3 animate-pulse">
          <div className="w-1/2 h-6 bg-gray-200 rounded" />
          <div className="mx-auto w-64 h-64 bg-gray-200 rounded-full" />
        </div>
      </Card.Root>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card.Root className="p-6">
        <Card.Header>
          <Card.Title>Despesas</Card.Title>
          <Card.Description>Distribuição de despesas</Card.Description>
        </Card.Header>
        <Card.Content>
          <p className="py-8 text-center text-gray-500">Nenhum gasto registrado neste mês</p>
        </Card.Content>
      </Card.Root>
    );
  }

  const totalGastos = data.reduce((sum, cat) => sum + cat.valor, 0);

  const handleClick = (categoriaId: string) => {
    if (categoriaId === 'outros') {
      navigate('/transacoes?tipo=despesa');
    } else {
      navigate(`/transacoes?categoria=${categoriaId}&tipo=despesa`);
    }
  };

  return (
    <Card.Root className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Despesas</h3>
        <p className="text-sm text-gray-600">Distribuição de despesas do mês</p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="valor"
              nameKey="categoriaNome"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              onClick={(entry) => handleClick(entry.categoriaId)}
              style={{ cursor: 'pointer' }}
            >
              {data.map((entry) => (
                <Cell key={`cell-${entry.categoriaId}`} fill={entry.cor} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4">
        <div className="flex justify-between items-center pt-3 border-t">
          <span className="text-sm font-medium text-gray-700">Total de Gastos</span>
          <span className="text-lg font-bold text-gray-900">{formatCurrency(totalGastos)}</span>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {data.slice(0, 3).map((categoria) => (
          <div
            key={categoria.categoriaId}
            className="flex justify-between items-center p-2 text-sm rounded cursor-pointer hover:bg-gray-50"
            onClick={() => handleClick(categoria.categoriaId)}
          >
            <div className="flex gap-2 items-center">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: categoria.cor }} />
              <span className="text-gray-700">{categoria.categoriaNome}</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="text-gray-600">{categoria.percentual.toFixed(1)}%</span>
              <span className="font-medium text-gray-900">{formatCurrency(categoria.valor)}</span>
            </div>
          </div>
        ))}
      </div>
    </Card.Root>
  );
};
