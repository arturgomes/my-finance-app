import type { FastifyReply, FastifyRequest } from 'fastify';
import { verifyToken } from '../services/auth.service';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      userId: string;
      email: string;
    };
  }
}

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    return reply.status(401).send({
      error: 'Token não fornecido',
    });
  }

  const token = authHeader.replace('Bearer ', '');

  const decoded = verifyToken(token);

  if (!decoded) {
    return reply.status(401).send({
      error: 'Token inválido ou expirado',
    });
  }

  request.user = decoded;
}
