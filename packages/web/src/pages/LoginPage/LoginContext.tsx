import type { FormEvent } from 'react';
import { createContext, useContext } from 'react';

export type LoginStep = 'credentials' | 'pin';

export type LoginContextValue = {
  step: LoginStep;
  email: string;
  senha: string;
  pin: string;
  error: string;
  isLoading: boolean;
  showBiometry: boolean;
  isLocked: boolean;
  failedAttempts: number;
  setEmail: (value: string) => void;
  setSenha: (value: string) => void;
  setPin: (value: string) => void;
  handleCredentialsSubmit: (e: FormEvent) => void;
  handlePinComplete: (pin: string) => void;
  handleBiometrySuccess: () => void;
  handleBiometryError: (error: string) => void;
  handleBack: () => void;
  navigateToRegister: () => void;
};

export const LoginContext = createContext<LoginContextValue | null>(null);

export function useLoginContext() {
  const context = useContext(LoginContext);
  if (!context) {
    throw new Error('Login compound components must be used within LoginPage');
  }
  return context;
}
