import { describe, expect, it } from 'vitest';
import type { SessionToken } from './session.service';
import { validateSession } from './session.service';

describe('session.service', () => {
  describe('validateSession', () => {
    it('should validate JWT token with valid structure', () => {
      const MOCK_VALID_JWT =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjM0NTYiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJleHAiOjk5OTk5OTk5OTl9.signature' as SessionToken;

      const isValid = validateSession(MOCK_VALID_JWT);

      expect(isValid).toBe(true);
    });

    it('should reject invalid token format', () => {
      const INVALID_TOKEN = 'invalid-token-123' as SessionToken;

      const isValid = validateSession(INVALID_TOKEN);

      expect(isValid).toBe(false);
    });

    it('should reject empty token', () => {
      const EMPTY_TOKEN = '' as SessionToken;

      const isValid = validateSession(EMPTY_TOKEN);

      expect(isValid).toBe(false);
    });

    it('should reject expired token', () => {
      const EXPIRED_JWT =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjM0NTYiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJleHAiOjE2MDk0NTkyMDB9.signature' as SessionToken;

      const isValid = validateSession(EXPIRED_JWT);

      expect(isValid).toBe(false);
    });

    it('should handle token with missing payload', () => {
      const MALFORMED_TOKEN = 'header..signature' as SessionToken;

      const isValid = validateSession(MALFORMED_TOKEN);

      expect(isValid).toBe(false);
    });

    it('should handle token with invalid base64', () => {
      const INVALID_BASE64_TOKEN = 'header.!!!invalid!!!.signature' as SessionToken;

      const isValid = validateSession(INVALID_BASE64_TOKEN);

      expect(isValid).toBe(false);
    });
  });
});
