export type RegisterRequest = {
  nome: string;
  email: string;
  senha: string;
  pin: string;
};

export type RegisterResponse = {
  success: boolean;
  message: string;
  data: {
    userId: string;
    token: string;
  };
};

export type LoginRequest = {
  email: string;
  senha: string;
  pin: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      nome: string;
      email: string;
      biometriaHabilitada: boolean;
    };
  };
};

export type VerifyPinRequest = {
  pin: string;
};

export type VerifyPinResponse = {
  success: boolean;
  message: string;
};

export type AuthError = {
  success: false;
  message: string;
  error?: string;
};
