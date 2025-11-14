import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/useAuth';
import { LoginAlerts, LoginHeader, LoginSteps } from './LoginComponents';
import { LoginContext, type LoginContextValue, type LoginStep } from './LoginContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLocked, failedAttempts } = useAuth();

  const [step, setStep] = useState<LoginStep>('credentials');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showBiometry, setShowBiometry] = useState(false);

  const handleCredentialsSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !senha) {
      setError('Email e senha são obrigatórios');
      return;
    }

    setStep('pin');
    setShowBiometry(true);
  };

  const handlePinComplete = async (enteredPin: string) => {
    if (isLocked) {
      setError('Conta bloqueada temporariamente. Tente novamente mais tarde.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await login({
        email,
        senha,
        pin: enteredPin,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login');
      setPin('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometrySuccess = () => {
    setError('');
    navigate('/dashboard');
  };

  const handleBack = () => {
    setError('');
    setPin('');
    setStep('credentials');
  };

  const contextValue: LoginContextValue = {
    step,
    email,
    senha,
    pin,
    error,
    isLoading,
    showBiometry,
    isLocked,
    failedAttempts,
    setEmail,
    setSenha,
    setPin,
    handleCredentialsSubmit,
    handlePinComplete,
    handleBiometrySuccess,
    handleBiometryError: setError,
    handleBack,
    navigateToRegister: () => navigate('/register'),
  };

  return (
    <LoginContext.Provider value={contextValue}>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-lg">
          <LoginHeader />
          <LoginAlerts />
          <LoginSteps />
        </div>
      </div>
    </LoginContext.Provider>
  );
}
