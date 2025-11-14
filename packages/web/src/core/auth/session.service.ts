export type SessionToken = string & { readonly __brand: 'SessionToken' };

type JWTPayload = {
  userId: string;
  email: string;
  exp: number;
  iat: number;
};

function parseJWT(token: string): JWTPayload | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(jsonPayload) as JWTPayload;
  } catch {
    return null;
  }
}

export function validateSession(token: SessionToken): boolean {
  if (!token) {
    return false;
  }

  const payload = parseJWT(token);
  if (!payload) {
    return false;
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && now > payload.exp) {
    return false;
  }

  return true;
}

export function invalidateSession(_token: SessionToken): void {
  // JWT tokens are stateless, no server-side invalidation needed
  // The token will be removed from localStorage by the auth client
}
