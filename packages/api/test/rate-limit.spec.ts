import Fastify, { type FastifyInstance } from 'fastify';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { authRoutes } from '../src/routes/auth.routes';
import { importacaoRoutes } from '../src/routes/importacao.routes';
import { pdfParserRoutes } from '../src/routes/pdf-parser.routes';

const RETRY_AFTER_TOLERANCE_SECONDS = 2;

describe('Rate Limiting', { timeout: 15000 }, () => {
  let app: FastifyInstance;
  let testCounter = 0;

  beforeAll(async () => {
    app = Fastify({ logger: false });
    await app.register(authRoutes);
    await app.register(importacaoRoutes);
    await app.register(pdfParserRoutes, { prefix: '/pdf-parser' });
    await app.ready();
  });

  afterEach(() => {
    // Increment counter to ensure unique IPs per test
    testCounter++;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Auth Endpoints - 5 requests per 15 minutes', () => {
    const AUTH_MAX_REQUESTS = 5;
    const AUTH_TIME_WINDOW_SECONDS = 15 * 60;

    it('should allow up to 5 login attempts', async () => {
      const uniqueIp = `192.168.1.${testCounter}`;
      const payload = { email: 'test@example.com', senha: 'password123', pin: '1234' };

      for (let i = 0; i < AUTH_MAX_REQUESTS; i++) {
        const response = await app.inject({
          method: 'POST',
          url: '/auth/login',
          payload,
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });

        expect(response.statusCode).not.toBe(429);
      }
    });

    it('should block 6th login attempt with 429', async () => {
      const uniqueIp = `192.168.2.${testCounter}`;
      const payload = { email: 'blocked@example.com', senha: 'password123', pin: '1234' };

      // Make 5 requests
      for (let i = 0; i < AUTH_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'POST',
          url: '/auth/login',
          payload,
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      // 6th request should be blocked
      const blockedResponse = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload,
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(blockedResponse.statusCode).toBe(429);
      const body = JSON.parse(blockedResponse.body);
      expect(body.error).toBe('Too many authentication attempts, please try again later');
      expect(body.retryAfter).toBeGreaterThan(0);
      expect(body.retryAfter).toBeLessThanOrEqual(
        AUTH_TIME_WINDOW_SECONDS + RETRY_AFTER_TOLERANCE_SECONDS
      );
    });

    it('should return Retry-After header on rate limit', async () => {
      const uniqueIp = `192.168.3.${testCounter}`;
      const payload = { email: 'retry@example.com', senha: 'password123', pin: '1234' };

      for (let i = 0; i < AUTH_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'POST',
          url: '/auth/login',
          payload,
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      const response = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload,
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(response.headers['retry-after']).toBeDefined();
      const retryAfter = Number.parseInt(response.headers['retry-after'] as string, 10);
      expect(retryAfter).toBeGreaterThan(0);
      expect(retryAfter).toBeLessThanOrEqual(
        AUTH_TIME_WINDOW_SECONDS + RETRY_AFTER_TOLERANCE_SECONDS
      );
    });

    it('should apply rate limiting to register endpoint', async () => {
      const uniqueIp = `192.168.4.${testCounter}`;
      const basePayload = {
        nome: 'Test User',
        senha: 'password123',
        pin: '1234',
      };

      for (let i = 0; i < AUTH_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'POST',
          url: '/auth/register',
          payload: { ...basePayload, email: `register${testCounter}-${i}@example.com` },
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      const blockedResponse = await app.inject({
        method: 'POST',
        url: '/auth/register',
        payload: { ...basePayload, email: `blocked-register-${testCounter}@example.com` },
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(blockedResponse.statusCode).toBe(429);
    });

    it('should apply rate limiting to verify-pin endpoint', async () => {
      const uniqueIp = `192.168.5.${testCounter}`;
      const payload = { email: 'pin@example.com', pin: '1234' };

      for (let i = 0; i < AUTH_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'POST',
          url: '/auth/verify-pin',
          payload,
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      const blockedResponse = await app.inject({
        method: 'POST',
        url: '/auth/verify-pin',
        payload,
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(blockedResponse.statusCode).toBe(429);
    });
  });

  describe('Upload Endpoints - 10 requests per 1 hour', () => {
    const UPLOAD_MAX_REQUESTS = 10;

    it('should allow up to 10 upload requests', async () => {
      const uniqueIp = `192.168.10.${testCounter}`;

      for (let i = 0; i < UPLOAD_MAX_REQUESTS; i++) {
        const response = await app.inject({
          method: 'POST',
          url: '/upload/cartao',
          headers: {
            'content-type': 'multipart/form-data',
            'x-forwarded-for': uniqueIp,
          },
        });

        // Should not be rate limited (401 unauthorized is OK, 429 is not)
        expect(response.statusCode).not.toBe(429);
      }
    });

    it('should block 11th upload request with 429', async () => {
      const uniqueIp = `192.168.11.${testCounter}`;

      for (let i = 0; i < UPLOAD_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'POST',
          url: '/upload/extrato',
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      const blockedResponse = await app.inject({
        method: 'POST',
        url: '/upload/extrato',
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(blockedResponse.statusCode).toBe(429);
      const body = JSON.parse(blockedResponse.body);
      expect(body.error).toBe('Too many upload requests, please try again later');
    });

    it('should apply rate limiting to PDF parser endpoint', async () => {
      const uniqueIp = `192.168.12.${testCounter}`;

      for (let i = 0; i < UPLOAD_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'POST',
          url: '/pdf-parser/parse',
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      const blockedResponse = await app.inject({
        method: 'POST',
        url: '/pdf-parser/parse',
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(blockedResponse.statusCode).toBe(429);
    });
  });

  describe('General API Endpoints - 100 requests per 15 minutes', () => {
    const API_MAX_REQUESTS = 100;

    it('should allow up to 100 requests to /auth/me', async () => {
      const uniqueIp = `192.168.20.${testCounter}`;

      for (let i = 0; i < API_MAX_REQUESTS; i++) {
        const response = await app.inject({
          method: 'GET',
          url: '/auth/me',
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });

        expect(response.statusCode).not.toBe(429);
      }
    });

    it('should block 101st request to /auth/me with 429', async () => {
      const uniqueIp = `192.168.21.${testCounter}`;
      const authHeader = 'Bearer test-token';

      for (let i = 0; i < API_MAX_REQUESTS; i++) {
        await app.inject({
          method: 'GET',
          url: '/auth/me',
          headers: {
            authorization: authHeader,
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      const blockedResponse = await app.inject({
        method: 'GET',
        url: '/auth/me',
        headers: {
          authorization: authHeader,
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(blockedResponse.statusCode).toBe(429);
      const body = JSON.parse(blockedResponse.body);
      expect(body.error).toBe('Too many requests, please try again later');
    });
  });

  describe('Rate Limiting Isolation', () => {
    it('should track rate limits per route independently', async () => {
      const uniqueIp = `192.168.30.${testCounter}`;
      const loginPayload = { email: 'isolation@example.com', senha: 'pass', pin: '1234' };

      // Use up login rate limit
      for (let i = 0; i < 5; i++) {
        await app.inject({
          method: 'POST',
          url: '/auth/login',
          payload: loginPayload,
          headers: {
            'x-forwarded-for': uniqueIp,
          },
        });
      }

      // Register should still work (different route)
      const registerResponse = await app.inject({
        method: 'POST',
        url: '/auth/register',
        payload: {
          nome: 'Test',
          email: `newuser-${testCounter}@example.com`,
          senha: 'pass',
          pin: '1234',
        },
        headers: {
          'x-forwarded-for': uniqueIp,
        },
      });

      expect(registerResponse.statusCode).not.toBe(429);
    });
  });
});
