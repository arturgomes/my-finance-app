import { Button, Input } from '@my-billings/ui';
import type { ReactNode } from 'react';
import { useId } from 'react';
import { PinInput } from '../../components/auth/PinInput';
import { useRegisterContext } from './RegisterContext';

function AlertMessage({ children }: { children: ReactNode }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{children}</div>
  );
}

export function RegisterHeader() {
  const { step } = useRegisterContext();

  const stepTitles = {
    info: 'Preencha seus dados',
    pin: 'Crie um PIN de 4 a 6 dígitos',
    confirm: 'Confirme seu PIN',
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-center text-gray-900">Criar Conta</h2>
      <p className="mt-2 text-center text-sm text-gray-600">{stepTitles[step]}</p>
    </div>
  );
}

export function RegisterAlerts() {
  const { error } = useRegisterContext();
  return error ? <AlertMessage>{error}</AlertMessage> : null;
}

export function InfoStep() {
  const { formData, isLoading, setFormData, handleInfoSubmit, navigateToLogin } =
    useRegisterContext();
  const nomeId = useId();
  const emailId = useId();
  const senhaId = useId();

  return (
    <form onSubmit={handleInfoSubmit} className="space-y-4">
      <div>
        <Input.Label htmlFor={nomeId}>Nome</Input.Label>
        <Input.Root>
          <Input.Field
            id={nomeId}
            type="text"
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            disabled={isLoading}
          />
        </Input.Root>
      </div>

      <div>
        <Input.Label htmlFor={emailId}>Email</Input.Label>
        <Input.Root>
          <Input.Field
            id={emailId}
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={isLoading}
          />
        </Input.Root>
      </div>

      <div>
        <Input.Label htmlFor={senhaId}>Senha</Input.Label>
        <Input.Root>
          <Input.Field
            id={senhaId}
            type="password"
            value={formData.senha}
            onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
            disabled={isLoading}
          />
        </Input.Root>
      </div>

      <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
        Continuar
      </Button>

      <Button
        type="button"
        onClick={navigateToLogin}
        variant="secondary"
        fullWidth
        disabled={isLoading}
      >
        Já tem conta? Faça login
      </Button>
    </form>
  );
}

export function PinStep() {
  const { pin, isLoading, setPin, handlePinComplete, handleBack } = useRegisterContext();

  return (
    <div className="space-y-6">
      <PinInput
        length={6}
        value={pin}
        onChange={setPin}
        onComplete={handlePinComplete}
        autoFocus
        disabled={isLoading}
      />

      <Button type="button" onClick={handleBack} variant="secondary" fullWidth disabled={isLoading}>
        Voltar
      </Button>
    </div>
  );
}

export function ConfirmPinStep() {
  const { confirmPin, error, isLoading, setConfirmPin, handleConfirmPinComplete, handleBack } =
    useRegisterContext();

  return (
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

      <Button type="button" onClick={handleBack} variant="secondary" fullWidth disabled={isLoading}>
        Voltar
      </Button>
    </div>
  );
}

export function RegisterSteps() {
  const { step } = useRegisterContext();

  if (step === 'info') {
    return <InfoStep />;
  }
  if (step === 'pin') {
    return <PinStep />;
  }
  return <ConfirmPinStep />;
}
