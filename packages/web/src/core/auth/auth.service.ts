import CryptoJS from 'crypto-js';

export type PinHash = string & { readonly __brand: 'PinHash' };

const MAX_FAILED_ATTEMPTS = 3;

export function hashPin(pin: string, salt: string): PinHash {
  const hash = CryptoJS.PBKDF2(pin, salt, {
    keySize: 256 / 32,
    iterations: 10000,
  }).toString();

  return hash as PinHash;
}

export function verifyPin(pin: string, hash: PinHash, salt: string): boolean {
  const computedHash = hashPin(pin, salt);
  return computedHash === hash;
}

export async function authenticateWithBiometry(): Promise<boolean> {
  try {
    if (!window.PublicKeyCredential) {
      return false;
    }
    // Web Authentication API implementation would go here
    // For now, return false as biometry is not implemented
    return false;
  } catch {
    return false;
  }
}

export function lockAfterFailedAttempts(attempts: number): boolean {
  return attempts >= MAX_FAILED_ATTEMPTS;
}
