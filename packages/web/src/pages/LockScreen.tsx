import { Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../core/auth/useAuth';

export function LockScreen() {
  const { isLocked, resetFailedAttempts } = useAuth();
  const [timeRemaining, setTimeRemaining] = useState(15 * 60); // 15 minutes in seconds

  useEffect(() => {
    if (!isLocked) {
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          resetFailedAttempts();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isLocked, resetFailedAttempts]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-lg text-center">
        <div className="flex justify-center">
          <Lock className="w-20 h-20 text-red-500" />
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900">Conta Bloqueada</h2>
          <p className="mt-4 text-gray-600">
            Sua conta foi temporariamente bloqueada devido a múltiplas tentativas de login
            incorretas.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-sm text-gray-600 mb-2">Tempo restante:</p>
          <p className="text-4xl font-bold text-red-600">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </p>
        </div>

        <div className="text-sm text-gray-500 space-y-2">
          <p>Por segurança, sua conta está bloqueada por 15 minutos.</p>
          <p>Você poderá tentar novamente quando o temporizador chegar a zero.</p>
        </div>
      </div>
    </div>
  );
}
