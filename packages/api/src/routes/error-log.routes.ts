import type { FastifyInstance } from 'fastify';
import { apiRateLimiter } from '../middleware/rate-limit.middleware';
import { ErrorLogModel } from '../models/error-log.model';
import { verifyToken } from '../services/auth.service';

type ErrorLogBody = {
  message: string;
  stack?: string;
  componentStack?: string;
  page?: string;
  component?: string;
  environment: 'development' | 'production';
  userAgent?: string;
  url?: string;
};

export async function errorLogRoutes(fastify: FastifyInstance) {
  fastify.post('/error-logs', { preHandler: apiRateLimiter }, async (request, reply) => {
    const body = request.body as ErrorLogBody;

    const { message, stack, componentStack, page, component, environment, userAgent, url } = body;

    if (!message) {
      return reply.status(400).send({
        error: 'Message is required',
      });
    }

    const authHeader = request.headers.authorization;
    let userId: string | undefined;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      if (decoded) {
        userId = decoded.userId;
      }
    }

    try {
      const errorLog = await ErrorLogModel.create({
        message: message.substring(0, 1000),
        stack: stack?.substring(0, 5000),
        componentStack: componentStack?.substring(0, 5000),
        userId,
        page: page?.substring(0, 200),
        component: component?.substring(0, 200),
        environment,
        userAgent: userAgent?.substring(0, 500) || request.headers['user-agent']?.substring(0, 500),
        url: url?.substring(0, 500),
        timestamp: new Date(),
        resolved: false,
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: String(errorLog._id),
        },
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to log error');
      return reply.status(500).send({
        error: 'Failed to log error',
      });
    }
  });

  fastify.get('/error-logs', { preHandler: apiRateLimiter }, async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({
        error: 'Unauthorized',
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return reply.status(401).send({
        error: 'Invalid token',
      });
    }

    const query = request.query as {
      page?: string;
      limit?: string;
      resolved?: string;
    };

    const page = Number.parseInt(query.page || '1', 10);
    const limit = Number.parseInt(query.limit || '50', 10);
    const resolved = query.resolved === 'true';

    const skip = (page - 1) * limit;

    try {
      const filter = resolved !== undefined ? { resolved } : {};

      const [logs, total] = await Promise.all([
        ErrorLogModel.find(filter)
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit)
          .select('-stack -componentStack')
          .lean(),
        ErrorLogModel.countDocuments(filter),
      ]);

      return reply.status(200).send({
        success: true,
        data: {
          logs,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to fetch error logs');
      return reply.status(500).send({
        error: 'Failed to fetch error logs',
      });
    }
  });

  fastify.get('/error-logs/:id', { preHandler: apiRateLimiter }, async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({
        error: 'Unauthorized',
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return reply.status(401).send({
        error: 'Invalid token',
      });
    }

    const params = request.params as { id: string };

    try {
      const errorLog = await ErrorLogModel.findById(params.id).lean();

      if (!errorLog) {
        return reply.status(404).send({
          error: 'Error log not found',
        });
      }

      return reply.status(200).send({
        success: true,
        data: errorLog,
      });
    } catch (err) {
      fastify.log.error({ err }, 'Failed to fetch error log');
      return reply.status(500).send({
        error: 'Failed to fetch error log',
      });
    }
  });

  fastify.patch(
    '/error-logs/:id/resolve',
    { preHandler: apiRateLimiter },
    async (request, reply) => {
      const authHeader = request.headers.authorization;

      if (!authHeader?.startsWith('Bearer ')) {
        return reply.status(401).send({
          error: 'Unauthorized',
        });
      }

      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      if (!decoded) {
        return reply.status(401).send({
          error: 'Invalid token',
        });
      }

      const params = request.params as { id: string };
      const body = request.body as { notes?: string };

      try {
        const errorLog = await ErrorLogModel.findByIdAndUpdate(
          params.id,
          {
            resolved: true,
            resolvedAt: new Date(),
            resolvedBy: decoded.userId,
            notes: body.notes?.substring(0, 2000),
          },
          { new: true }
        );

        if (!errorLog) {
          return reply.status(404).send({
            error: 'Error log not found',
          });
        }

        return reply.status(200).send({
          success: true,
          data: errorLog,
        });
      } catch (err) {
        fastify.log.error({ err }, 'Failed to resolve error log');
        return reply.status(500).send({
          error: 'Failed to resolve error log',
        });
      }
    }
  );
}
