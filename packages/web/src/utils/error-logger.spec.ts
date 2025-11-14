import { describe, expect, it, vi } from 'vitest';
import { logError, sanitizeErrorForLogging } from './error-logger';

const mockErrorInfo: React.ErrorInfo = {
  componentStack: 'at Component\n  at ErrorBoundary',
};

describe('sanitizeErrorForLogging', () => {
  it('removes bearer tokens from error messages', () => {
    const error = new Error('Failed to fetch: Bearer abc123def456');
    const result = sanitizeErrorForLogging(error);

    expect(result).toBe('Failed to fetch: [REDACTED]');
  });

  it('removes api keys from error messages', () => {
    const error = new Error('Invalid api_key: sk_test_123456');
    const result = sanitizeErrorForLogging(error);

    expect(result).toBe('Invalid api_key: [REDACTED]');
  });

  it('removes passwords from error messages', () => {
    const error = new Error('Login failed for password: secret123');
    const result = sanitizeErrorForLogging(error);

    expect(result).toBe('Login failed for password: [REDACTED]');
  });

  it('removes tokens with = separator', () => {
    const error = new Error('Auth failed: token=abc123def');
    const result = sanitizeErrorForLogging(error);

    expect(result).toBe('Auth failed: token=[REDACTED]');
  });

  it('preserves error messages without sensitive data', () => {
    const error = new Error('Network request failed');
    const result = sanitizeErrorForLogging(error);

    expect(result).toBe('Network request failed');
  });

  it('handles multiple sensitive patterns in one message', () => {
    const error = new Error('Error: token=abc123 password: secret api_key: key123');
    const result = sanitizeErrorForLogging(error);

    expect(result).not.toContain('abc123');
    expect(result).not.toContain('secret');
    expect(result).not.toContain('key123');
    expect(result).toContain('[REDACTED]');
  });
});

describe('logError', () => {
  it('returns structured error object with context', () => {
    const error = new Error('Test error');
    const context = {
      page: 'dashboard',
      component: 'DashboardWidget',
    };

    const result = logError(error, mockErrorInfo, context);

    expect(result).toMatchObject({
      message: 'Test error',
      stack: expect.any(String),
      componentStack: mockErrorInfo.componentStack,
      context: {
        page: 'dashboard',
        component: 'DashboardWidget',
        timestamp: expect.any(String),
        environment: expect.any(String),
      },
    });
  });

  it('includes stack trace in structured error', () => {
    const error = new Error('Stack test');
    const result = logError(error, mockErrorInfo);

    expect(result.stack).toBeDefined();
    expect(result.stack).toContain('Stack test');
  });

  it('includes component stack in structured error', () => {
    const error = new Error('Component error');
    const result = logError(error, mockErrorInfo);

    expect(result.componentStack).toBe(mockErrorInfo.componentStack);
  });

  it('generates ISO timestamp', () => {
    const error = new Error('Timestamp test');
    const result = logError(error, mockErrorInfo);

    expect(result.context.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it('works with minimal context', () => {
    const error = new Error('Minimal test');
    const result = logError(error, mockErrorInfo);

    expect(result.message).toBe('Minimal test');
    expect(result.context).toBeDefined();
    expect(result.context.timestamp).toBeDefined();
    expect(result.context.environment).toBeDefined();
  });

  it('logs to console in development', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('Console test');

    logError(error, mockErrorInfo);

    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});
