import { Fingerprint } from 'lucide-react';
import { useState } from 'react';
import { authenticateWithBiometry } from '../../core/auth/auth.service';

type BiometryButtonProps = {
  onSuccess: () => void;
  onError: (error: string) => void;
  disabled?: boolean;
};

export function BiometryButton({ onSuccess, onError, disabled = false }: BiometryButtonProps) {
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleBiometry = async () => {
    if (disabled || isAuthenticating) {
      return;
    }

    setIsAuthenticating(true);
    try {
      const success = await authenticateWithBiometry();
      if (success) {
        onSuccess();
      } else {
        onError('Autenticação biométrica falhou');
      }
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Erro na autenticação biométrica');
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBiometry}
      disabled={disabled || isAuthenticating}
      className={`
        flex items-center justify-center gap-2
        px-6 py-3 rounded-lg
        bg-blue-500 text-white font-semibold
        transition-all duration-150
        hover:bg-blue-600 active:bg-blue-700
        ${disabled || isAuthenticating ? 'opacity-50 cursor-not-allowed' : ''}
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
      `}
      aria-label="Authenticate with biometry"
    >
      <Fingerprint className={`w-5 h-5 ${isAuthenticating ? 'animate-pulse' : ''}`} />
      {isAuthenticating ? 'Autenticando...' : 'Usar Biometria'}
    </button>
  );
}
