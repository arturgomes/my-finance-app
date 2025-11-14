import bcrypt from 'bcrypt';
import CryptoJS from 'crypto-js';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { UsuarioId } from '../models/types/branded-ids';

export type PinHash = string & { readonly __brand: 'PinHash' };

const SALT_ROUNDS = 10;

export function hashPin(pin: string, salt: string): PinHash {
  const hash = CryptoJS.PBKDF2(pin, salt, {
    keySize: 256 / 32,
    iterations: 10000,
  }).toString();

  return hash as PinHash;
}

export function verifyPin(pin: string, hash: string, salt: string): boolean {
  const computedHash = hashPin(pin, salt);
  return computedHash === hash;
}

export function generateSalt(): string {
  return CryptoJS.lib.WordArray.random(32).toString();
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: UsuarioId | string, email: string): string {
  const userIdString = typeof userId === 'string' ? userId : userId.toString();
  return jwt.sign({ userId: userIdString, email }, env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string; email: string };
    return decoded;
  } catch {
    return null;
  }
}
