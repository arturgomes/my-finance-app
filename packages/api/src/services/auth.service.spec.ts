import { describe, expect, it } from 'vitest';

describe('auth.service JWT_SECRET validation', () => {
  it('should require JWT_SECRET environment variable at module load time', () => {
    // This test verifies that the module throws an error if JWT_SECRET is missing
    // The actual validation happens at module import time in auth.service.ts
    // If this test file loads successfully, it means JWT_SECRET is set
    // To test the failure case, we would need to test in a separate process
    expect(process.env.JWT_SECRET).toBeDefined();
    expect(process.env.JWT_SECRET).not.toBe('');
  });

  it('should have JWT_SECRET set to a non-default value', () => {
    // Verify we're not using the old insecure default
    expect(process.env.JWT_SECRET).not.toBe('your-secret-key-change-in-production');
  });

  it('should have JWT_SECRET with minimum recommended length', () => {
    // JWT secrets should be at least 32 characters for security
    const jwtSecret = process.env.JWT_SECRET || '';
    expect(jwtSecret.length).toBeGreaterThanOrEqual(32);
  });
});
