import type { FormEvent } from 'react';
import { createContext, useContext } from 'react';

export type RegisterStep = 'info' | 'pin' | 'confirm';

export type FormData = {
  nome: string;
  email: string;
  senha: string;
};

export type RegisterContextValue = {
  step: RegisterStep;
  formData: FormData;
  pin: string;
  confirmPin: string;
  error: string;
  isLoading: boolean;
  setFormData: (data: FormData) => void;
  setPin: (value: string) => void;
  setConfirmPin: (value: string) => void;
  handleInfoSubmit: (e: FormEvent) => void;
  handlePinComplete: (pin: string) => void;
  handleConfirmPinComplete: (confirmPin: string) => void;
  handleBack: () => void;
  navigateToLogin: () => void;
};

export const RegisterContext = createContext<RegisterContextValue | null>(null);

export function useRegisterContext() {
  const context = useContext(RegisterContext);
  if (!context) {
    throw new Error('Register compound components must be used within RegisterPage');
  }
  return context;
}
