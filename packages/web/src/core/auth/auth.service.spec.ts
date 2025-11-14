import { describe, expect, it } from 'vitest';
import {
  authenticateWithBiometry,
  hashPin,
  lockAfterFailedAttempts,
  verifyPin,
} from './auth.service';

describe('auth.service', () => {
  describe('hashPin', () => {
    it('should hash PIN with salt successfully', () => {
      const PIN = '1234';
      const SALT = 'test-salt-123';

      const hashed = hashPin(PIN, SALT);

      expect(hashed).toBeTruthy();
      expect(hashed).not.toBe(PIN);
    });

    it('should produce different hashes for different PINs', () => {
      const PIN_1 = '1234';
      const PIN_2 = '5678';
      const SALT = 'same-salt';

      const hash1 = hashPin(PIN_1, SALT);
      const hash2 = hashPin(PIN_2, SALT);

      expect(hash1).not.toBe(hash2);
    });

    it('should produce different hashes for same PIN with different salts', () => {
      const PIN = '1234';
      const SALT_1 = 'salt-alpha';
      const SALT_2 = 'salt-beta';

      const hash1 = hashPin(PIN, SALT_1);
      const hash2 = hashPin(PIN, SALT_2);

      expect(hash1).not.toBe(hash2);
    });

    it('should produce same hash for same PIN and salt', () => {
      const PIN = '9876';
      const SALT = 'consistent-salt';

      const hash1 = hashPin(PIN, SALT);
      const hash2 = hashPin(PIN, SALT);

      expect(hash1).toBe(hash2);
    });

    it('should handle 4-digit PIN', () => {
      const PIN_4_DIGITS = '1234';
      const SALT = 'salt';

      const hashed = hashPin(PIN_4_DIGITS, SALT);

      expect(hashed).toBeTruthy();
      expect(hashed.length).toBeGreaterThan(0);
    });

    it('should handle 6-digit PIN', () => {
      const PIN_6_DIGITS = '123456';
      const SALT = 'salt';

      const hashed = hashPin(PIN_6_DIGITS, SALT);

      expect(hashed).toBeTruthy();
      expect(hashed.length).toBeGreaterThan(0);
    });
  });

  describe('verifyPin', () => {
    it('should verify correct PIN successfully', () => {
      const CORRECT_PIN = '1234';
      const SALT = 'verification-salt';
      const hash = hashPin(CORRECT_PIN, SALT);

      const result = verifyPin(CORRECT_PIN, hash, SALT);

      expect(result).toBe(true);
    });

    it('should reject incorrect PIN', () => {
      const CORRECT_PIN = '1234';
      const WRONG_PIN = '9999';
      const SALT = 'verification-salt';
      const hash = hashPin(CORRECT_PIN, SALT);

      const result = verifyPin(WRONG_PIN, hash, SALT);

      expect(result).toBe(false);
    });

    it('should reject PIN with wrong salt', () => {
      const PIN = '1234';
      const ORIGINAL_SALT = 'original-salt';
      const WRONG_SALT = 'wrong-salt';
      const hash = hashPin(PIN, ORIGINAL_SALT);

      const result = verifyPin(PIN, hash, WRONG_SALT);

      expect(result).toBe(false);
    });

    it('should handle verification of 4-digit PIN', () => {
      const PIN = '4567';
      const SALT = 'salt';
      const hash = hashPin(PIN, SALT);

      const result = verifyPin(PIN, hash, SALT);

      expect(result).toBe(true);
    });

    it('should handle verification of 6-digit PIN', () => {
      const PIN = '456789';
      const SALT = 'salt';
      const hash = hashPin(PIN, SALT);

      const result = verifyPin(PIN, hash, SALT);

      expect(result).toBe(true);
    });
  });

  describe('authenticateWithBiometry', () => {
    it('should return false when biometry is not available', async () => {
      const result = await authenticateWithBiometry();

      expect(result).toBe(false);
    });

    it('should return false in browser without WebAuthn support', async () => {
      const result = await authenticateWithBiometry();

      expect(result).toBe(false);
    });
  });

  describe('lockAfterFailedAttempts', () => {
    it('should not lock after 1 failed attempt', () => {
      const ONE_ATTEMPT = 1;

      const shouldLock = lockAfterFailedAttempts(ONE_ATTEMPT);

      expect(shouldLock).toBe(false);
    });

    it('should not lock after 2 failed attempts', () => {
      const TWO_ATTEMPTS = 2;

      const shouldLock = lockAfterFailedAttempts(TWO_ATTEMPTS);

      expect(shouldLock).toBe(false);
    });

    it('should lock after 3 failed attempts', () => {
      const THREE_ATTEMPTS = 3;

      const shouldLock = lockAfterFailedAttempts(THREE_ATTEMPTS);

      expect(shouldLock).toBe(true);
    });

    it('should lock after more than 3 failed attempts', () => {
      const FOUR_ATTEMPTS = 4;
      const FIVE_ATTEMPTS = 5;

      expect(lockAfterFailedAttempts(FOUR_ATTEMPTS)).toBe(true);
      expect(lockAfterFailedAttempts(FIVE_ATTEMPTS)).toBe(true);
    });

    it('should not lock with 0 attempts', () => {
      const ZERO_ATTEMPTS = 0;

      const shouldLock = lockAfterFailedAttempts(ZERO_ATTEMPTS);

      expect(shouldLock).toBe(false);
    });

    it('should handle negative attempts gracefully', () => {
      const NEGATIVE_ATTEMPTS = -1;

      const shouldLock = lockAfterFailedAttempts(NEGATIVE_ATTEMPTS);

      expect(shouldLock).toBe(false);
    });
  });

  describe('PIN security properties', () => {
    const COMMON_PINS = ['0000', '1234', '1111', '5555', '9999'];
    const SALT = 'test-salt';

    it('should produce unique hashes for common PINs', () => {
      const hashes = COMMON_PINS.map((pin) => hashPin(pin, SALT));

      const uniqueHashes = new Set(hashes);
      expect(uniqueHashes.size).toBe(COMMON_PINS.length);
    });

    it('should verify all common PINs correctly', () => {
      COMMON_PINS.forEach((pin) => {
        const hash = hashPin(pin, SALT);
        const isValid = verifyPin(pin, hash, SALT);

        expect(isValid).toBe(true);
      });
    });

    it('should reject wrong PINs for all common PINs', () => {
      const WRONG_PIN = '8888';

      COMMON_PINS.forEach((correctPin) => {
        if (correctPin === WRONG_PIN) {
          return;
        }

        const hash = hashPin(correctPin, SALT);
        const isValid = verifyPin(WRONG_PIN, hash, SALT);

        expect(isValid).toBe(false);
      });
    });
  });
});
