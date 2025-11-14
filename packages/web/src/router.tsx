import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { PublicRoute } from './components/auth/PublicRoute';
import { ErrorBoundary, ErrorFallback, RouteErrorBoundary } from './components/error';
import { MainLayout } from './components/layout';
import { LandingLayout } from './components/layout/LandingLayout';
import { ROUTES } from './lib/constants/routes';
import { BoletosPage } from './pages/BoletosPage';
import { CartoesPage } from './pages/CartoesPage';
import { CategoriasPage } from './pages/CategoriasPage';
import { ContasPage } from './pages/ContasPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmprestimosPage } from './pages/EmprestimosPage';
import { ImportHistoryPage } from './pages/ImportHistoryPage';
import { ImportPage } from './pages/ImportPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { LandingPage } from './pages/LandingPage';
import { LockScreen } from './pages/LockScreen';
import { LoginPage } from './pages/LoginPage';
import { PlanejamentoPage } from './pages/PlanejamentoPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { UpgradePage } from './pages/UpgradePage';
import { logError } from './utils/error-logger';

export const router = createBrowserRouter([
  {
    element: <LandingLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: ROUTES.HOME,
        element: (
          <PublicRoute>
            <LandingPage />
          </PublicRoute>
        ),
      },
      {
        path: '/landing-preview',
        element: <LandingPage />,
      },
    ],
  },
  {
    element: <MainLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: ROUTES.AUTH.LOGIN,
        element: <LoginPage />,
      },
      {
        path: ROUTES.AUTH.REGISTER,
        element: <RegisterPage />,
      },
      {
        path: '/subscribe',
        element: <SubscriptionPage />,
      },
      {
        path: ROUTES.AUTH.LOCKED,
        element: <LockScreen />,
      },
      {
        path: ROUTES.DASHBOARD,
        element: (
          <ProtectedRoute>
            <ErrorBoundary
              fallback={(error, resetError) => (
                <ErrorFallback error={error} resetError={resetError} severity="page" />
              )}
              onError={(error, errorInfo) => logError(error, errorInfo, { page: 'dashboard' })}
            >
              <DashboardPage />
            </ErrorBoundary>
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.TRANSACTIONS,
        element: (
          <ProtectedRoute>
            <TransactionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.CONTAS,
        element: (
          <ProtectedRoute>
            <ContasPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.CARTOES,
        element: (
          <ProtectedRoute>
            <CartoesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.CATEGORIAS,
        element: (
          <ProtectedRoute>
            <CategoriasPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.EMPRESTIMOS,
        element: (
          <ProtectedRoute>
            <EmprestimosPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.PLANNING,
        element: (
          <ProtectedRoute>
            <PlanejamentoPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.INVESTMENTS,
        element: (
          <ProtectedRoute>
            <InvestmentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.BOLETOS,
        element: (
          <ProtectedRoute>
            <BoletosPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.IMPORT,
        element: (
          <ProtectedRoute>
            <ErrorBoundary
              fallback={(error, resetError) => (
                <ErrorFallback error={error} resetError={resetError} severity="page" />
              )}
              onError={(error, errorInfo) => logError(error, errorInfo, { page: 'import' })}
            >
              <ImportPage />
            </ErrorBoundary>
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.IMPORT_HISTORY,
        element: (
          <ProtectedRoute>
            <ImportHistoryPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.SETTINGS,
        element: (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.UPGRADE,
        element: (
          <ProtectedRoute>
            <UpgradePage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
