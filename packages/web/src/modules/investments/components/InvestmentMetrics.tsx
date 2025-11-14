type InvestmentMetricsProps = {
  label: string;
  value: number;
  format: 'currency' | 'percentage';
};

export function InvestmentMetrics({ label, value, format }: InvestmentMetricsProps) {
  const formattedValue =
    format === 'currency'
      ? new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        }).format(value)
      : `${value.toFixed(2)}%`;

  return (
    <div className="text-center">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-lg font-bold text-gray-900">{formattedValue}</div>
    </div>
  );
}
