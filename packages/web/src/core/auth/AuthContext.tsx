import type { LoginRequest, RegisterRequest } from '@my-billings/shared/auth-types';
import type { ReactNode } from 'react';
import { createContext, useCallback, useEffect, useState } from 'react';
import * as authClient from './auth.client';
import type { SessionToken } from './session.service';
import { invalidateSession, validateSession } from './session.service';

type User = {
  id: string;
  nome: string;
  email: string;
  biometriaHabilitada: boolean;
};

type AuthState = {
  user: User | null;
  token: string | null;
  sessionToken: SessionToken | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  failedAttempts: number;
  isLocked: boolean;
};

type AuthContextType = AuthState & {
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  verifyPin: (pin: string) => Promise<boolean>;
  resetFailedAttempts: () => void;
  checkSession: () => boolean;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

const MAX_FAILED_ATTEMPTS = 3;
const LOCK_DURATION = 15 * 60 * 1000; // 15 minutes

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    sessionToken: null,
    isAuthenticated: false,
    isLoading: true,
    failedAttempts: 0,
    isLocked: false,
  });

  // Check for existing session on mount
  useEffect(() => {
    const clearAuthAndStopLoading = () => {
      authClient.removeToken();
      setState((prev) => ({ ...prev, isLoading: false }));
    };

    const initAuthWithToken = async (token: string) => {
      const session = token as SessionToken;
      const isValid = validateSession(session);

      if (!isValid) {
        clearAuthAndStopLoading();
        return;
      }

      try {
        const response = await authClient.getMe(token);
        setState((prev) => ({
          ...prev,
          user: response.data,
          token,
          sessionToken: session,
          isAuthenticated: true,
          isLoading: false,
        }));
      } catch (_error) {
        clearAuthAndStopLoading();
      }
    };

    const initAuth = async () => {
      const token = authClient.getToken();
      if (!token) {
        setState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      await initAuthWithToken(token);
    };

    initAuth();
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    try {
      const response = await authClient.login(data);
      const session = response.data.token as SessionToken;

      authClient.saveToken(response.data.token);

      setState({
        user: response.data.user,
        token: response.data.token,
        sessionToken: session,
        isAuthenticated: true,
        isLoading: false,
        failedAttempts: 0,
        isLocked: false,
      });
    } catch (error) {
      setState((prev) => {
        const newAttempts = prev.failedAttempts + 1;
        const shouldLock = newAttempts >= MAX_FAILED_ATTEMPTS;

        if (shouldLock) {
          setTimeout(() => {
            setState((state) => ({
              ...state,
              failedAttempts: 0,
              isLocked: false,
            }));
          }, LOCK_DURATION);
        }

        return {
          ...prev,
          failedAttempts: newAttempts,
          isLocked: shouldLock,
        };
      });

      throw error;
    }
  }, []);

  const register = useCallback(async (data: RegisterRequest) => {
    const response = await authClient.register(data);
    const session = response.data.token as SessionToken;

    authClient.saveToken(response.data.token);

    setState({
      user: {
        id: response.data.userId,
        nome: data.nome,
        email: data.email,
        biometriaHabilitada: false,
      },
      token: response.data.token,
      sessionToken: session,
      isAuthenticated: true,
      isLoading: false,
      failedAttempts: 0,
      isLocked: false,
    });
  }, []);

  const logout = useCallback(() => {
    if (state.sessionToken) {
      invalidateSession(state.sessionToken);
    }
    authClient.removeToken();
    setState({
      user: null,
      token: null,
      sessionToken: null,
      isAuthenticated: false,
      isLoading: false,
      failedAttempts: 0,
      isLocked: false,
    });
  }, [state.sessionToken]);

  const verifyPin = useCallback(
    async (pin: string): Promise<boolean> => {
      if (!state.token) {
        return false;
      }

      try {
        await authClient.verifyPin(pin, state.token);
        return true;
      } catch {
        return false;
      }
    },
    [state.token]
  );

  const resetFailedAttempts = useCallback(() => {
    setState((prev) => ({
      ...prev,
      failedAttempts: 0,
      isLocked: false,
    }));
  }, []);

  const checkSession = useCallback((): boolean => {
    if (!state.sessionToken) {
      return false;
    }
    return validateSession(state.sessionToken);
  }, [state.sessionToken]);

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    verifyPin,
    resetFailedAttempts,
    checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
