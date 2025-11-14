import { Avatar, Badge, Dropdown } from '@my-billings/ui';
import { ChevronDown, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/core/auth/useAuth';
import { useNavigation } from '@/core/navigation';
import { ROUTES } from '@/lib/constants/routes';

export function ProfileDropdown() {
  const { user, logout } = useAuth();
  const { plan } = useNavigation();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const handleSettings = () => {
    navigate(ROUTES.SETTINGS);
  };

  const handleLogout = () => {
    logout();
    navigate(ROUTES.AUTH.LOGIN);
  };

  return (
    <Dropdown>
      <Dropdown.Trigger className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors">
        <Avatar name={user.nome} size="sm" />
        <span className="hidden sm:inline text-sm font-medium text-gray-700">
          {user.nome.split(' ')[0]}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-500" />
      </Dropdown.Trigger>

      <Dropdown.Menu align="right">
        <div className="px-4 py-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Avatar name={user.nome} size="md" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{user.nome}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
          {plan && (
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                Plano: {plan.name}
              </Badge>
            </div>
          )}
        </div>

        <Dropdown.Item onClick={handleSettings}>
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            <span>Configurações</span>
          </div>
        </Dropdown.Item>

        <Dropdown.Separator />

        <Dropdown.Item onClick={handleLogout} variant="danger">
          <div className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </div>
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
