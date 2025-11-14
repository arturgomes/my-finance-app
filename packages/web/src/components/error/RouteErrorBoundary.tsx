import { Button, Card } from '@my-billings/ui';
import { AlertCircle, Home } from 'lucide-react';
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return (
        <div className="flex items-center justify-center min-h-screen p-4">
          <Card.Root className="w-full max-w-md">
            <Card.Header>
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle className="h-6 w-6 text-orange-500" />
                <Card.Title className="text-orange-600">Página não encontrada</Card.Title>
              </div>
              <Card.Description>
                A página que você está procurando não existe ou foi movida.
              </Card.Description>
            </Card.Header>

            <Card.Content>
              <div className="flex gap-2">
                <Button onClick={handleGoBack} variant="outline" className="flex-1">
                  Voltar
                </Button>
                <Button onClick={handleGoHome} variant="default" className="flex-1">
                  <Home className="h-4 w-4 mr-2" />
                  Ir para Dashboard
                </Button>
              </div>
            </Card.Content>
          </Card.Root>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card.Root className="w-full max-w-md">
          <Card.Header>
            <div className="flex items-center gap-3 mb-2">
              <AlertCircle className="h-6 w-6 text-red-500" />
              <Card.Title className="text-red-600">Erro {error.status}</Card.Title>
            </div>
            <Card.Description>{error.statusText || 'Ocorreu um erro.'}</Card.Description>
          </Card.Header>

          <Card.Content>
            <div className="flex gap-2">
              <Button onClick={handleGoBack} variant="outline" className="flex-1">
                Voltar
              </Button>
              <Button onClick={handleGoHome} variant="default" className="flex-1">
                <Home className="h-4 w-4 mr-2" />
                Ir para Dashboard
              </Button>
            </div>
          </Card.Content>
        </Card.Root>
      </div>
    );
  }

  const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card.Root className="w-full max-w-md">
        <Card.Header>
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="h-6 w-6 text-red-500" />
            <Card.Title className="text-red-600">Ops! Algo deu errado</Card.Title>
          </div>
          <Card.Description>Ocorreu um erro inesperado ao carregar esta página.</Card.Description>
        </Card.Header>

        <Card.Content>
          {import.meta.env.DEV && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm font-medium text-red-800 mb-1">Detalhes do erro:</p>
              <p className="text-xs text-red-700 font-mono break-all">{errorMessage}</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button onClick={handleGoBack} variant="outline" className="flex-1">
              Voltar
            </Button>
            <Button onClick={handleGoHome} variant="default" className="flex-1">
              <Home className="h-4 w-4 mr-2" />
              Ir para Dashboard
            </Button>
          </div>
        </Card.Content>
      </Card.Root>
    </div>
  );
}
