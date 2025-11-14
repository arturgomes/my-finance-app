import { Link } from 'react-router-dom';
import { ROUTES } from '../../lib/constants/routes';

export function PublicHeader() {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6 max-w-7xl mx-auto">
        <AppTitle />
        <AuthActions />
      </div>
    </header>
  );
}

function AppTitle() {
  return (
    <Link
      to={ROUTES.HOME}
      className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
    >
      My Billings
    </Link>
  );
}

function AuthActions() {
  return (
    <div className="flex items-center gap-3">
      <Link
        to={ROUTES.AUTH.LOGIN}
        className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 px-4 py-2 text-base bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500"
      >
        Entrar
      </Link>
      <Link
        to={ROUTES.AUTH.REGISTER}
        className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 px-4 py-2 text-base bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500"
      >
        Cadastrar
      </Link>
    </div>
  );
}
