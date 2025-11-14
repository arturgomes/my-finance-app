import { Button, Card } from '@my-billings/ui';
import { AlertCircle, ArrowRight, CheckCircle, Info, Lightbulb, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useInsights } from '../hooks/useAnalytics';

const getInsightIcon = (tipo: string) => {
  switch (tipo) {
    case 'spending':
      return <AlertCircle className="h-5 w-5" />;
    case 'saving':
      return <CheckCircle className="h-5 w-5" />;
    case 'budget':
      return <TrendingUp className="h-5 w-5" />;
    case 'goal':
      return <Lightbulb className="h-5 w-5" />;
    case 'trend':
      return <TrendingUp className="h-5 w-5" />;
    default:
      return <Info className="h-5 w-5" />;
  }
};

const getSeverityStyles = (severidade: string) => {
  switch (severidade) {
    case 'success':
      return {
        bg: 'bg-green-50',
        border: 'border-green-200',
        iconColor: 'text-green-600',
        titleColor: 'text-green-900',
        descColor: 'text-green-700',
      };
    case 'warning':
      return {
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        iconColor: 'text-yellow-600',
        titleColor: 'text-yellow-900',
        descColor: 'text-yellow-700',
      };
    case 'danger':
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        iconColor: 'text-red-600',
        titleColor: 'text-red-900',
        descColor: 'text-red-700',
      };
    default:
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        iconColor: 'text-blue-600',
        titleColor: 'text-blue-900',
        descColor: 'text-blue-700',
      };
  }
};

export const InsightsPanel = () => {
  const { data, isLoading } = useInsights();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card.Root className="p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-gray-200 rounded w-1/2" />
          <div className="h-20 bg-gray-200 rounded" />
          <div className="h-20 bg-gray-200 rounded" />
        </div>
      </Card.Root>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card.Root className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Insights Financeiros</h3>
        </div>
        <p className="text-sm text-gray-500">
          Continue registrando transações para receber insights personalizados
        </p>
      </Card.Root>
    );
  }

  return (
    <Card.Root className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="h-5 w-5 text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-900">Insights Financeiros</h3>
      </div>

      <div className="space-y-3">
        {data.map((insight) => {
          const styles = getSeverityStyles(insight.severidade);

          return (
            <div key={insight.id} className={`p-4 rounded-lg border ${styles.bg} ${styles.border}`}>
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 ${styles.iconColor}`}>{getInsightIcon(insight.tipo)}</div>

                <div className="flex-1">
                  <h4 className={`font-semibold text-sm ${styles.titleColor}`}>{insight.titulo}</h4>
                  <p className={`text-sm mt-1 ${styles.descColor}`}>{insight.descricao}</p>

                  {insight.acao && (
                    <Button
                      variant="link"
                      size="sm"
                      className={`mt-2 px-0 h-auto ${styles.iconColor}`}
                      onClick={() => insight.acao?.link && navigate(insight.acao.link)}
                    >
                      {insight.acao.label}
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          Insights atualizados automaticamente com base em suas transações
        </p>
      </div>
    </Card.Root>
  );
};
