import type { FastifyInstance, FastifyReply } from 'fastify';
import { apiRateLimiter, authRateLimiter } from '../middleware/rate-limit.middleware';
import {
  findUserByEmail,
  registerUser,
  type VerifyPinResult,
  verifyPin as verifyPinRepo,
} from '../repositories/auth.repository';
import {
  generateSalt,
  generateToken,
  hashPassword,
  hashPin,
  verifyPassword,
  verifyPin,
  verifyToken,
} from '../services/auth.service';

async function handlePinVerificationResult(
  result: VerifyPinResult,
  reply: FastifyReply,
  userId: string,
  email: string
) {
  if (!result.success) {
    if (result.isLocked) {
      return reply.status(423).send({
        error: 'Conta bloqueada por múltiplas tentativas incorretas',
        lockUntil: result.lockUntil,
      });
    }

    return reply.status(401).send({
      error: 'PIN incorreto',
    });
  }

  const token = generateToken(userId, email);

  return {
    success: true,
    message: 'Autenticação realizada com sucesso',
    data: {
      token,
      user: result.usuario,
    },
  };
}

export async function authRoutes(fastify: FastifyInstance) {
  fastify.get('/auth/me', { preHandler: apiRateLimiter }, async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        error: 'Token não fornecido',
      });
    }

    const token = authHeader.substring(7);

    const decoded = verifyToken(token);

    if (!decoded) {
      return reply.status(401).send({
        error: 'Token inválido',
      });
    }

    const usuario = await findUserByEmail(decoded.email);

    if (!usuario) {
      return reply.status(401).send({
        error: 'Usuário não encontrado',
      });
    }

    return reply.status(200).send({
      success: true,
      data: {
        id: usuario._id.toString(),
        nome: usuario.nome,
        email: usuario.email,
        biometriaHabilitada: usuario.biometriaHabilitada || false,
      },
    });
  });

  fastify.post('/auth/register', { preHandler: authRateLimiter }, async (request, reply) => {
    const body = request.body as {
      nome: string;
      email: string;
      senha: string;
      pin: string;
    };

    const { nome, email, senha, pin } = body;

    if (!nome || !email || !senha || !pin) {
      return reply.status(400).send({
        error: 'Campos obrigatórios: nome, email, senha, pin',
      });
    }

    if (pin.length < 4 || pin.length > 6) {
      return reply.status(400).send({
        error: 'PIN deve ter entre 4 e 6 dígitos',
      });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return reply.status(409).send({
        error: 'Email já cadastrado',
      });
    }

    const hashedPassword = await hashPassword(senha);
    const pinSalt = generateSalt();
    const pinHash = hashPin(pin, pinSalt);

    const userId = await registerUser({
      nome,
      email,
      senha: hashedPassword,
      pinHash,
      pinSalt,
    });

    const token = generateToken(userId, email);

    return reply.status(201).send({
      success: true,
      message: 'Usuário registrado com sucesso',
      data: {
        userId,
        token,
      },
    });
  });

  fastify.post('/auth/login', { preHandler: authRateLimiter }, async (request, reply) => {
    const body = request.body as {
      email: string;
      senha: string;
      pin: string;
    };

    const { email, senha, pin } = body;

    if (!email || !senha || !pin) {
      return reply.status(400).send({
        error: 'Campos obrigatórios: email, senha, pin',
      });
    }

    const usuario = await findUserByEmail(email);
    if (!usuario) {
      return reply.status(401).send({
        error: 'Credenciais inválidas',
      });
    }

    const isPasswordValid = await verifyPassword(senha, usuario.senha);
    if (!isPasswordValid) {
      return reply.status(401).send({
        error: 'Credenciais inválidas',
      });
    }

    const isPinValid = verifyPin(pin, usuario.pinHash, usuario.pinSalt);
    const result = await verifyPinRepo(usuario._id, isPinValid);

    const authResult = await handlePinVerificationResult(
      result,
      reply,
      usuario._id.toString(),
      usuario.email
    );

    if (!authResult) {
      return;
    }

    return reply.status(200).send(authResult);
  });

  fastify.post('/auth/verify-pin', { preHandler: authRateLimiter }, async (request, reply) => {
    const body = request.body as {
      email: string;
      pin: string;
    };

    const { email, pin } = body;

    if (!email || !pin) {
      return reply.status(400).send({
        error: 'Campos obrigatórios: email, pin',
      });
    }

    const usuario = await findUserByEmail(email);
    if (!usuario) {
      return reply.status(401).send({
        error: 'Credenciais inválidas',
      });
    }

    const isPinValid = verifyPin(pin, usuario.pinHash, usuario.pinSalt);

    const result = await verifyPinRepo(usuario._id, isPinValid);

    if (!result.success) {
      if (result.isLocked) {
        return reply.status(423).send({
          error: 'Conta bloqueada por múltiplas tentativas incorretas',
          lockUntil: result.lockUntil,
        });
      }

      return reply.status(401).send({
        error: 'PIN incorreto',
      });
    }

    const token = generateToken(usuario._id.toString(), usuario.email);

    return reply.status(200).send({
      message: 'PIN verificado com sucesso',
      token,
      usuario: result.usuario,
    });
  });
}
