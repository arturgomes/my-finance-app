import type { UsuarioId } from '../models/types/branded-ids';
import { UsuarioModel } from '../models/usuario.model';

export type RegisterUserData = {
  nome: string;
  email: string;
  senha: string;
  pinHash: string;
  pinSalt: string;
};

export type VerifyPinResult = {
  success: boolean;
  usuario?: {
    id: UsuarioId;
    nome: string;
    email: string;
    biometriaHabilitada: boolean;
  };
  isLocked?: boolean;
  lockUntil?: Date;
};

const LOCK_DURATION_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 3;

export async function registerUser(data: RegisterUserData): Promise<UsuarioId> {
  const usuario = await UsuarioModel.create(data);
  return usuario._id;
}

export async function findUserByEmail(email: string) {
  return UsuarioModel.findOne({ email: email.toLowerCase() }).select('+senha +pinHash +pinSalt');
}

export async function verifyPin(userId: UsuarioId, isValid: boolean): Promise<VerifyPinResult> {
  const usuario = await UsuarioModel.findById(userId);

  if (!usuario) {
    return { success: false };
  }

  if (usuario.bloqueadoAte && usuario.bloqueadoAte > new Date()) {
    return {
      success: false,
      isLocked: true,
      lockUntil: usuario.bloqueadoAte,
    };
  }

  if (usuario.bloqueadoAte && usuario.bloqueadoAte <= new Date()) {
    usuario.bloqueadoAte = null;
    usuario.tentativasLoginFalhadas = 0;
    await usuario.save();
  }

  if (!isValid) {
    usuario.tentativasLoginFalhadas += 1;

    if (usuario.tentativasLoginFalhadas >= MAX_FAILED_ATTEMPTS) {
      usuario.bloqueadoAte = new Date(Date.now() + LOCK_DURATION_MS);
      await usuario.save();

      return {
        success: false,
        isLocked: true,
        lockUntil: usuario.bloqueadoAte,
      };
    }

    await usuario.save();
    return { success: false };
  }

  usuario.tentativasLoginFalhadas = 0;
  usuario.bloqueadoAte = null;
  usuario.ultimoLogin = new Date();
  await usuario.save();

  return {
    success: true,
    usuario: {
      id: usuario._id,
      nome: usuario.nome,
      email: usuario.email,
      biometriaHabilitada: usuario.biometriaHabilitada,
    },
  };
}

export async function updateLastLogin(userId: UsuarioId): Promise<void> {
  await UsuarioModel.findByIdAndUpdate(userId, {
    ultimoLogin: new Date(),
  });
}

export async function toggleBiometry(userId: UsuarioId, enabled: boolean): Promise<void> {
  await UsuarioModel.findByIdAndUpdate(userId, {
    biometriaHabilitada: enabled,
  });
}

export async function resetFailedAttempts(userId: UsuarioId): Promise<void> {
  await UsuarioModel.findByIdAndUpdate(userId, {
    tentativasLoginFalhadas: 0,
    bloqueadoAte: null,
  });
}
