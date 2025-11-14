type ErrorContext = {
  page?: string;
  component?: string;
  userId?: string;
  timestamp: string;
  environment: string;
};

type StructuredError = {
  message: string;
  stack?: string;
  componentStack?: string;
  context: ErrorContext;
};

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

async function sendErrorToAPI(structuredError: StructuredError): Promise<void> {
  try {
    const token = localStorage.getItem('auth_token');

    const sanitizedMessage = sanitizeErrorForLogging(new Error(structuredError.message));

    await fetch(`${API_BASE_URL}/error-logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({
        message: sanitizedMessage,
        stack: structuredError.stack,
        componentStack: structuredError.componentStack,
        page: structuredError.context.page,
        component: structuredError.context.component,
        environment: structuredError.context.environment,
        url: window.location.href,
      }),
    });
  } catch (err) {
    // biome-ignore lint/suspicious/noConsole: Error logging requires console
    console.error('Failed to send error to API:', err);
  }
}

export function logError(
  error: Error,
  errorInfo: React.ErrorInfo,
  context: Omit<ErrorContext, 'timestamp' | 'environment'> = {}
): StructuredError {
  const structuredError: StructuredError = {
    message: error.message,
    stack: error.stack,
    componentStack: errorInfo.componentStack,
    context: {
      ...context,
      timestamp: new Date().toISOString(),
      environment: import.meta.env.MODE,
    },
  };

  if (import.meta.env.DEV) {
    // biome-ignore lint/suspicious/noConsole: Error logging requires console
    console.error('Error caught by boundary:', {
      error: structuredError.message,
      stack: structuredError.stack,
      component: structuredError.componentStack,
      context: structuredError.context,
    });
  } else {
    // biome-ignore lint/suspicious/noConsole: Error logging requires console
    console.error('Application error:', {
      message: structuredError.message,
      context: structuredError.context,
    });
  }

  sendErrorToAPI(structuredError).catch(() => {
    // Silently fail - already logged to console
  });

  return structuredError;
}

export function sanitizeErrorForLogging(error: Error): string {
  const sensitivePatterns: Array<{ pattern: RegExp; replacement: string }> = [
    { pattern: /(token[=:])\s*["']?[\w-]+["']?/gi, replacement: '$1[REDACTED]' },
    { pattern: /(password[=:])\s*["']?[^"'\s]+["']?/gi, replacement: '$1 [REDACTED]' },
    { pattern: /(api[_-]?key[=:])\s*["']?[\w-]+["']?/gi, replacement: '$1 [REDACTED]' },
    { pattern: /bearer\s+[\w-]+/gi, replacement: '[REDACTED]' },
  ];

  let sanitized = error.message;

  for (const { pattern, replacement } of sensitivePatterns) {
    sanitized = sanitized.replace(pattern, replacement);
  }

  return sanitized;
}
