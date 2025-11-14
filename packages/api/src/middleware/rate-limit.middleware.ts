import type { FastifyReply, FastifyRequest, HookHandlerDoneFunction } from 'fastify';

type RateLimitConfig = {
  max: number;
  timeWindow: string;
  errorMessage: string;
};

type RateLimitStore = {
  requests: Map<string, number[]>;
};

const store: RateLimitStore = {
  requests: new Map(),
};

function parseTimeWindow(timeWindow: string): number {
  const match = timeWindow.match(/^(\d+)\s*(minute|minutes|hour|hours|min|hr|h|m)s?$/i);
  if (!match) {
    throw new Error(`Invalid timeWindow format: ${timeWindow}`);
  }

  const value = Number.parseInt(match[1], 10);
  const unit = match[2].toLowerCase();

  if (unit === 'minute' || unit === 'minutes' || unit === 'min' || unit === 'm') {
    return value * 60 * 1000;
  }
  if (unit === 'hour' || unit === 'hours' || unit === 'hr' || unit === 'h') {
    return value * 60 * 60 * 1000;
  }

  throw new Error(`Invalid timeWindow unit: ${unit}`);
}

function getClientIp(request: FastifyRequest): string {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return request.ip || 'unknown';
}

function createRateLimiter(config: RateLimitConfig) {
  const timeWindowMs = parseTimeWindow(config.timeWindow);

  return (request: FastifyRequest, reply: FastifyReply, done: HookHandlerDoneFunction): void => {
    const clientIp = getClientIp(request);
    const key = `${clientIp}:${request.routeOptions.url}`;
    const now = Date.now();

    const timestamps = store.requests.get(key) || [];
    const validTimestamps = timestamps.filter((ts) => now - ts < timeWindowMs);

    if (validTimestamps.length >= config.max) {
      const oldestTimestamp = validTimestamps[0];
      const resetTime = oldestTimestamp + timeWindowMs;
      const retryAfter = Math.ceil((resetTime - now) / 1000);

      reply.header('Retry-After', retryAfter.toString());
      reply.status(429).send({
        error: config.errorMessage,
        retryAfter,
      });
      return;
    }

    validTimestamps.push(now);
    store.requests.set(key, validTimestamps);

    done();
  };
}

export const authRateLimiter = createRateLimiter({
  max: 5,
  timeWindow: '15 minutes',
  errorMessage: 'Too many authentication attempts, please try again later',
});

export const uploadRateLimiter = createRateLimiter({
  max: 10,
  timeWindow: '1 hour',
  errorMessage: 'Too many upload requests, please try again later',
});

export const apiRateLimiter = createRateLimiter({
  max: 100,
  timeWindow: '15 minutes',
  errorMessage: 'Too many requests, please try again later',
});
