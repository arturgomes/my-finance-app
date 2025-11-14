import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/useAuth';
import { RegisterAlerts, RegisterHeader, RegisterSteps } from './RegisterComponents';
import {
  type FormData,
  RegisterContext,
  type RegisterContextValue,
  type RegisterStep,
} from './RegisterContext';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [step, setStep] = useState<RegisterStep>('info');
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    email: '',
    senha: '',
  });
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleInfoSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.nome || !formData.email || !formData.senha) {
      setError('Todos os campos são obrigatórios');
      return;
    }

    if (formData.senha.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setStep('pin');
  };

  const handlePinComplete = (enteredPin: string) => {
    setPin(enteredPin);
    setStep('confirm');
  };

  const handleConfirmPinComplete = async (enteredConfirmPin: string) => {
    setConfirmPin(enteredConfirmPin);

    if (enteredConfirmPin !== pin) {
      setError('Os PINs não coincidem');
      setConfirmPin('');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await register({
        ...formData,
        pin: enteredConfirmPin,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar');
      setStep('info');
      setPin('');
      setConfirmPin('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setError('');
    if (step === 'confirm') {
      setConfirmPin('');
      setStep('pin');
    } else if (step === 'pin') {
      setPin('');
      setStep('info');
    }
  };

  const contextValue: RegisterContextValue = {
    step,
    formData,
    pin,
    confirmPin,
    error,
    isLoading,
    setFormData,
    setPin,
    setConfirmPin,
    handleInfoSubmit,
    handlePinComplete,
    handleConfirmPinComplete,
    handleBack,
    navigateToLogin: () => navigate('/login'),
  };

  return (
    <RegisterContext.Provider value={contextValue}>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-lg">
          <RegisterHeader />
          <RegisterAlerts />
          <RegisterSteps />
        </div>
      </div>
    </RegisterContext.Provider>
  );
}
