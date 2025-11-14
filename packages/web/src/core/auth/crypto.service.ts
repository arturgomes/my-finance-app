import CryptoJS from 'crypto-js';

export type EncryptedData = string & { readonly __brand: 'EncryptedData' };

export function encrypt(data: string, key: string): EncryptedData {
  const encrypted = CryptoJS.AES.encrypt(data, key).toString();
  return encrypted as EncryptedData;
}

export function decrypt(encrypted: EncryptedData, key: string): string {
  if (!encrypted) {
    return '';
  }

  try {
    const decrypted = CryptoJS.AES.decrypt(encrypted, key);

    if (decrypted.sigBytes < 0) {
      throw new Error('Decryption failed: invalid key or corrupted data');
    }

    const plainText = decrypted.toString(CryptoJS.enc.Utf8);
    return plainText;
  } catch (error) {
    throw new Error(
      `Decryption failed: ${error instanceof Error ? error.message : 'unknown error'}`
    );
  }
}

export function generateSalt(): string {
  return CryptoJS.lib.WordArray.random(32).toString();
}
