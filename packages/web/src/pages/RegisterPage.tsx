import { Button } from '@my-billings/ui';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PinInput } from '../components/auth/PinInput';
import { useAuth } from '../core/auth/useAuth';
import type { PlanId } from '../lib/constants/pricing';
import { PRICING_PLANS } from '../lib/constants/pricing';

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('free');

  const [step, setStep] = useState<'info' | 'pin' | 'confirm'>('info');
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
  });
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Pre-select plan from URL if available
  useEffect(() => {
    const planParam = searchParams.get('plan') as PlanId | null;
    if (planParam && planParam in PRICING_PLANS) {
      setSelectedPlan(planParam);
    }
  }, [searchParams]);

  const handleInfoSubmit = (e: React.FormEvent) => {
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
      // If user selected a paid plan, redirect to subscription page
      // Otherwise go straight to dashboard
      if (selectedPlan !== 'free') {
        navigate(`/subscribe?plan=${selectedPlan}`);
      } else {
        navigate('/dashboard');
      }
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-lg">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">Criar Conta</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {step === 'info' && 'Preencha seus dados'}
            {step === 'pin' && 'Crie um PIN de 4 a 6 dígitos'}
            {step === 'confirm' && 'Confirme seu PIN'}
          </p>
          {selectedPlan !== 'free' && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800 text-center">
                📋 Plano selecionado: <strong>{PRICING_PLANS[selectedPlan].name}</strong>
                <br />
                <span className="text-xs">
                  Após o registro, você poderá ativar seu trial de 14 dias
                </span>
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {step === 'info' && (
          <form onSubmit={handleInfoSubmit} className="space-y-4">
            <div>
              <label htmlFor="nome" className="block text-sm font-medium text-gray-700">
                Nome
              </label>
              <input
                id="nome"
                type="text"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="senha" className="block text-sm font-medium text-gray-700">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                value={formData.senha}
                onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>

            <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
              Continuar
            </Button>

            <Button
              type="button"
              onClick={() => navigate('/login')}
              variant="secondary"
              fullWidth
              disabled={isLoading}
            >
              Já tem conta? Faça login
            </Button>
          </form>
        )}

        {step === 'pin' && (
          <div className="space-y-6">
            <PinInput
              length={6}
              value={pin}
              onChange={setPin}
              onComplete={handlePinComplete}
              autoFocus
              disabled={isLoading}
            />

            <Button
              type="button"
              onClick={handleBack}
              variant="secondary"
              fullWidth
              disabled={isLoading}
            >
              Voltar
            </Button>
          </div>
        )}

        {step === 'confirm' && (
          <div className="space-y-6">
            <PinInput
              length={6}
              value={confirmPin}
              onChange={setConfirmPin}
              onComplete={handleConfirmPinComplete}
              autoFocus
              disabled={isLoading}
              error={!!error}
            />

            <Button
              type="button"
              onClick={handleBack}
              variant="secondary"
              fullWidth
              disabled={isLoading}
            >
              Voltar
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
