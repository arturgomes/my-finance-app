import type {
  AuthError,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  VerifyPinResponse,
} from '@my-billings/shared/auth-types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

export async function register(data: RegisterRequest): Promise<RegisterResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error: AuthError = await response.json();
    throw new Error(error.message || 'Erro ao registrar usuário');
  }

  return response.json();
}

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error: AuthError = await response.json();
    throw new Error(error.message || 'Erro ao fazer login');
  }

  return response.json();
}

export async function verifyPin(pin: string, token: string): Promise<VerifyPinResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/verify-pin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ pin }),
  });

  if (!response.ok) {
    const error: AuthError = await response.json();
    throw new Error(error.message || 'Erro ao verificar PIN');
  }

  return response.json();
}

type User = {
  id: string;
  nome: string;
  email: string;
  biometriaHabilitada: boolean;
};

export async function getMe(token: string): Promise<{ success: boolean; data: User }> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error: AuthError = await response.json();
    throw new Error(error.message || 'Erro ao buscar dados do usuário');
  }

  return response.json();
}

// Token management
const TOKEN_KEY = 'auth_token';

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
