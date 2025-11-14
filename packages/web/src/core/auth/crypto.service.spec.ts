import { describe, expect, it } from 'vitest';
import { decrypt, type EncryptedData, encrypt, generateSalt } from './crypto.service';

describe('crypto.service', () => {
  describe('generateSalt', () => {
    it('should generate a unique salt', () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();

      expect(salt1).toBeTruthy();
      expect(salt2).toBeTruthy();
      expect(salt1).not.toBe(salt2);
    });

    it('should generate salt with minimum length of 32 characters', () => {
      const MINIMUM_SALT_LENGTH = 32;
      const salt = generateSalt();

      expect(salt.length).toBeGreaterThanOrEqual(MINIMUM_SALT_LENGTH);
    });
  });

  describe('encrypt', () => {
    it('should encrypt plain text data successfully', () => {
      const PLAIN_DATA = 'sensitive account number: 1234-5678';
      const ENCRYPTION_KEY = 'test-key-123';

      const encrypted = encrypt(PLAIN_DATA, ENCRYPTION_KEY);

      expect(encrypted).toBeTruthy();
      expect(encrypted).not.toBe(PLAIN_DATA);
    });

    it('should produce different output for same data with different keys', () => {
      const PLAIN_DATA = 'R$ 10.000,00';
      const KEY_1 = 'key-alpha';
      const KEY_2 = 'key-beta';

      const encrypted1 = encrypt(PLAIN_DATA, KEY_1);
      const encrypted2 = encrypt(PLAIN_DATA, KEY_2);

      expect(encrypted1).not.toBe(encrypted2);
    });

    it('should encrypt empty string', () => {
      const EMPTY_STRING = '';
      const KEY = 'test-key';

      const encrypted = encrypt(EMPTY_STRING, KEY);

      expect(encrypted).toBeTruthy();
    });

    it('should handle large data strings', () => {
      const LARGE_DATA = JSON.stringify({
        account: '1234-5678-9012-3456',
        balance: 'R$ 999.999,99',
        owner: 'Test User',
        transactions: Array.from({ length: 100 }, (_, i) => ({
          id: i,
          amount: i * 100,
        })),
      });
      const KEY = 'test-key';

      const encrypted = encrypt(LARGE_DATA, KEY);

      expect(encrypted).toBeTruthy();
      expect(encrypted).not.toBe(LARGE_DATA);
    });
  });

  describe('decrypt', () => {
    it('should decrypt encrypted data back to original', () => {
      const ORIGINAL_DATA = 'loan amount: R$ 50.000,00';
      const KEY = 'test-key-456';

      const encrypted = encrypt(ORIGINAL_DATA, KEY);
      const decrypted = decrypt(encrypted, KEY);

      expect(decrypted).toBe(ORIGINAL_DATA);
    });

    it('should fail to decrypt with wrong key', () => {
      const DATA = 'secret data';
      const CORRECT_KEY = 'correct-key';
      const WRONG_KEY = 'wrong-key';

      const encrypted = encrypt(DATA, CORRECT_KEY);

      expect(() => decrypt(encrypted, WRONG_KEY)).toThrow();
    });

    it('should decrypt empty encrypted string', () => {
      const EMPTY_STRING = '';
      const KEY = 'test-key';

      const encrypted = encrypt(EMPTY_STRING, KEY);
      const decrypted = decrypt(encrypted, KEY);

      expect(decrypted).toBe(EMPTY_STRING);
    });

    it('should handle decryption of complex JSON data', () => {
      const COMPLEX_DATA = JSON.stringify({
        userId: '123',
        accounts: [
          { id: 1, balance: 1000.5 },
          { id: 2, balance: 2000.75 },
        ],
        timestamp: new Date().toISOString(),
      });
      const KEY = 'secure-key-789';

      const encrypted = encrypt(COMPLEX_DATA, KEY);
      const decrypted = decrypt(encrypted, KEY);

      expect(decrypted).toBe(COMPLEX_DATA);
      expect(JSON.parse(decrypted)).toEqual(JSON.parse(COMPLEX_DATA));
    });

    it('should fail with invalid encrypted data format', () => {
      const INVALID_ENCRYPTED = 'not-encrypted-data' as EncryptedData;
      const KEY = 'test-key';

      expect(() => decrypt(INVALID_ENCRYPTED, KEY)).toThrow();
    });
  });

  describe('encryption/decryption round-trip', () => {
    const TEST_CASES = [
      { data: 'simple text', key: 'key1' },
      { data: 'R$ 1.234,56', key: 'key2' },
      { data: JSON.stringify({ amount: 1000 }), key: 'key3' },
      { data: '🔒 secured data', key: 'key4' },
      {
        data: 'special chars: !@#$%^&*()_+-=[]{}|;:,.<>?',
        key: 'key5',
      },
    ] as const;

    TEST_CASES.forEach(({ data, key }) => {
      it(`should correctly round-trip: "${data.substring(0, 30)}..."`, () => {
        const encrypted = encrypt(data, key);
        const decrypted = decrypt(encrypted, key);

        expect(decrypted).toBe(data);
      });
    });
  });
});
