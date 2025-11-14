import type { Boleto } from '@my-billings/shared/types/boleto.types';
import { Card } from '@my-billings/ui';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

type BoletoChartsProps = {
  boletos: Boleto[];
};

const TIPO_LABELS: Record<string, string> = {
  agua: 'Água',
  luz: 'Luz',
  gas: 'Gás',
  internet: 'Internet',
  telefone: 'Telefone',
  condominio: 'Condomínio',
  iptu: 'IPTU',
  aluguel: 'Aluguel',
  outros: 'Outros',
};

const COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#6366f1', // indigo
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const BoletoCharts = ({ boletos }: BoletoChartsProps) => {
  const boletosByType = boletos.reduce(
    (acc, boleto) => {
      const tipo = boleto.tipo;
      if (!acc[tipo]) {
        acc[tipo] = { count: 0, total: 0 };
      }
      acc[tipo].count += 1;
      acc[tipo].total += boleto.valor;
      return acc;
    },
    {} as Record<string, { count: number; total: number }>
  );

  const countChartData = Object.entries(boletosByType).map(([tipo, data]) => ({
    name: TIPO_LABELS[tipo] || tipo,
    value: data.count,
  }));

  const valueChartData = Object.entries(boletosByType).map(([tipo, data]) => ({
    name: TIPO_LABELS[tipo] || tipo,
    value: data.total,
  }));

  const totalBoletos = boletos.length;
  const totalValor = boletos.reduce((sum, b) => sum + b.valor, 0);

  if (boletos.length === 0) {
    return (
      <Card.Root>
        <Card.Header>
          <Card.Title>Estatísticas</Card.Title>
        </Card.Header>
        <Card.Content>
          <p className="text-gray-500 text-center py-8">Nenhum dado disponível</p>
        </Card.Content>
      </Card.Root>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card.Root>
          <Card.Header>
            <Card.Title>Boletos por Tipo (Quantidade)</Card.Title>
            <Card.Description>Distribuição de boletos por categoria</Card.Description>
          </Card.Header>
          <Card.Content>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={countChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {countChartData.map((entry, index) => (
                      <Cell key={`cell-count-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">Total de boletos</p>
              <p className="text-2xl font-bold">{totalBoletos}</p>
            </div>
          </Card.Content>
        </Card.Root>

        <Card.Root>
          <Card.Header>
            <Card.Title>Boletos por Tipo (Valor)</Card.Title>
            <Card.Description>Distribuição de valores por categoria</Card.Description>
          </Card.Header>
          <Card.Content>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={valueChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }) => `${name}: ${formatCurrency(Number(value))}`}
                  >
                    {valueChartData.map((entry, index) => (
                      <Cell key={`cell-value-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: unknown) => formatCurrency(Number(value))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">Valor total</p>
              <p className="text-2xl font-bold">{formatCurrency(totalValor)}</p>
            </div>
          </Card.Content>
        </Card.Root>
      </div>

      <Card.Root>
        <Card.Header>
          <Card.Title>Resumo por Tipo</Card.Title>
          <Card.Description>Estatísticas detalhadas por categoria</Card.Description>
        </Card.Header>
        <Card.Content>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Tipo</th>
                  <th className="text-right py-3 px-4 font-semibold">Quantidade</th>
                  <th className="text-right py-3 px-4 font-semibold">Valor Total</th>
                  <th className="text-right py-3 px-4 font-semibold">Valor Médio</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(boletosByType)
                  .sort(([, a], [, b]) => b.total - a.total)
                  .map(([tipo, data]) => (
                    <tr key={tipo} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{TIPO_LABELS[tipo] || tipo}</td>
                      <td className="text-right py-3 px-4">{data.count}</td>
                      <td className="text-right py-3 px-4">{formatCurrency(data.total)}</td>
                      <td className="text-right py-3 px-4">
                        {formatCurrency(data.total / data.count)}
                      </td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-bold">
                  <td className="py-3 px-4">Total</td>
                  <td className="text-right py-3 px-4">{totalBoletos}</td>
                  <td className="text-right py-3 px-4">{formatCurrency(totalValor)}</td>
                  <td className="text-right py-3 px-4">
                    {formatCurrency(totalValor / totalBoletos)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card.Content>
      </Card.Root>
    </div>
  );
};
