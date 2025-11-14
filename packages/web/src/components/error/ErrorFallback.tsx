import { Button, Card } from '@my-billings/ui';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type ErrorSeverity = 'page' | 'section' | 'widget';

type ErrorFallbackProps = {
  error: Error;
  resetError?: () => void;
  severity?: ErrorSeverity;
};

const severityConfig = {
  page: {
    title: 'Ops! Algo deu errado',
    description: 'Ocorreu um erro inesperado nesta página.',
    showHomeButton: true,
  },
  section: {
    title: 'Erro nesta seção',
    description: 'Não foi possível carregar este conteúdo.',
    showHomeButton: false,
  },
  widget: {
    title: 'Erro ao carregar',
    description: 'Este componente não pôde ser carregado.',
    showHomeButton: false,
  },
};

export function ErrorFallback({ error, resetError, severity = 'page' }: ErrorFallbackProps) {
  const navigate = useNavigate();
  const config = severityConfig[severity];

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  const showErrorDetails = import.meta.env.DEV;

  return (
    <div
      className={severity === 'page' ? 'flex items-center justify-center min-h-screen p-4' : 'p-4'}
    >
      <Card.Root className="w-full max-w-md">
        <Card.Header>
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="h-6 w-6 text-red-500" />
            <Card.Title className="text-red-600">{config.title}</Card.Title>
          </div>
          <Card.Description>{config.description}</Card.Description>
        </Card.Header>

        <Card.Content>
          {showErrorDetails && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm font-medium text-red-800 mb-1">Detalhes do erro:</p>
              <p className="text-xs text-red-700 font-mono break-all">{error.message}</p>
            </div>
          )}

          <div className="flex gap-2">
            {resetError && (
              <Button onClick={resetError} variant="default" className="flex-1">
                <RefreshCw className="h-4 w-4 mr-2" />
                Tentar Novamente
              </Button>
            )}

            {config.showHomeButton && (
              <Button onClick={handleGoHome} variant="outline" className="flex-1">
                <Home className="h-4 w-4 mr-2" />
                Ir para Dashboard
              </Button>
            )}
          </div>
        </Card.Content>
      </Card.Root>
    </div>
  );
}
