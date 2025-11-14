import { Button, Input } from '@my-billings/ui';
import type { ReactNode } from 'react';
import { useId } from 'react';
import { BiometryButton } from '../../components/auth/BiometryButton';
import { PinInput } from '../../components/auth/PinInput';
import { useLoginContext } from './LoginContext';

function AlertMessage({ type, children }: { type: 'error' | 'warning'; children: ReactNode }) {
  const colorClasses =
    type === 'error'
      ? 'bg-red-50 border-red-200 text-red-700'
      : 'bg-yellow-50 border-yellow-200 text-yellow-700';

  return <div className={`border px-4 py-3 rounded ${colorClasses}`}>{children}</div>;
}

export function LoginHeader() {
  const { step } = useLoginContext();

  return (
    <div>
      <h2 className="text-3xl font-bold text-center text-gray-900">Login</h2>
      <p className="mt-2 text-center text-sm text-gray-600">
        {step === 'credentials' ? 'Entre com suas credenciais' : 'Digite seu PIN'}
      </p>
    </div>
  );
}

export function LoginAlerts() {
  const { error, isLocked, failedAttempts, step } = useLoginContext();
  const remainingAttempts = 3 - failedAttempts;

  return (
    <>
      {error && <AlertMessage type="error">{error}</AlertMessage>}

      {isLocked && (
        <AlertMessage type="warning">
          Conta bloqueada por 15 minutos devido a múltiplas tentativas incorretas.
        </AlertMessage>
      )}

      {!isLocked && failedAttempts > 0 && step === 'pin' && (
        <AlertMessage type="warning">
          {remainingAttempts} tentativa{remainingAttempts !== 1 ? 's' : ''} restante
          {remainingAttempts !== 1 ? 's' : ''}
        </AlertMessage>
      )}
    </>
  );
}

export function CredentialsStep() {
  const {
    email,
    senha,
    isLoading,
    setEmail,
    setSenha,
    handleCredentialsSubmit,
    navigateToRegister,
  } = useLoginContext();
  const emailId = useId();
  const senhaId = useId();

  return (
    <form onSubmit={handleCredentialsSubmit} className="space-y-4">
      <div>
        <Input.Label htmlFor={emailId}>Email</Input.Label>
        <Input.Root>
          <Input.Field
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            disabled={isLoading}
          />
        </Input.Root>
      </div>

      <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
        Continuar
      </Button>

      <Button
        type="button"
        onClick={navigateToRegister}
        variant="secondary"
        fullWidth
        disabled={isLoading}
      >
        Não tem conta? Registre-se
      </Button>
    </form>
  );
}

export function PinStep() {
  const {
    pin,
    isLoading,
    isLocked,
    showBiometry,
    error,
    setPin,
    handlePinComplete,
    handleBiometrySuccess,
    handleBiometryError,
    handleBack,
  } = useLoginContext();

  return (
    <div className="space-y-6">
      <PinInput
        length={6}
        value={pin}
        onChange={setPin}
        onComplete={handlePinComplete}
        autoFocus
        disabled={isLoading || isLocked}
        error={!!error}
      />

      {showBiometry && !isLocked && (
        <div className="flex justify-center">
          <BiometryButton
            onSuccess={handleBiometrySuccess}
            onError={handleBiometryError}
            disabled={isLoading}
          />
        </div>
      )}

      <Button type="button" onClick={handleBack} variant="secondary" fullWidth disabled={isLoading}>
        Voltar
      </Button>
    </div>
  );
}

export function LoginSteps() {
  const { step } = useLoginContext();
  return step === 'credentials' ? <CredentialsStep /> : <PinStep />;
}
