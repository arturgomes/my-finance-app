import 'dotenv/config';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { UsuarioModel } from '../usuario.model';

const TEST_MONGODB_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/my-billings-test';

describe('UsuarioModel', () => {
  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
  });

  afterAll(async () => {
    await UsuarioModel.deleteMany({});
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await UsuarioModel.deleteMany({});
  });

  describe('Happy Path', () => {
    it('should create a valid usuario', async () => {
      const usuarioData = {
        nome: 'João Silva',
        email: 'joao@example.com',
        senha: 'senha123',
        pinHash: 'hash123',
        pinSalt: 'salt123',
      };

      const usuario = await UsuarioModel.create(usuarioData);

      expect(usuario._id).toBeDefined();
      expect(usuario.nome).toBe(usuarioData.nome);
      expect(usuario.email).toBe(usuarioData.email.toLowerCase());
      expect(usuario.createdAt).toBeInstanceOf(Date);
      expect(usuario.updatedAt).toBeInstanceOf(Date);
    });

    it('should lowercase email automatically', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Maria',
        email: 'MARIA@EXAMPLE.COM',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      expect(usuario.email).toBe('maria@example.com');
    });

    it('should not return senha by default (select: false)', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Pedro',
        email: 'pedro@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      const foundUsuario = await UsuarioModel.findById(usuario._id);
      expect(foundUsuario?.senha).toBeUndefined();
    });
  });

  describe('Edge Cases', () => {
    it('should fail when nome has less than 2 characters', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'J',
          email: 'j@example.com',
          senha: 'senha123',
        })
      ).rejects.toThrow();
    });

    it('should fail when nome exceeds 100 characters', async () => {
      const longName = 'a'.repeat(101);
      await expect(
        UsuarioModel.create({
          nome: longName,
          email: 'long@example.com',
          senha: 'senha123',
        })
      ).rejects.toThrow();
    });

    it('should fail with invalid email format', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'Test User',
          email: 'invalid-email',
          senha: 'senha123',
        })
      ).rejects.toThrow();
    });

    it('should fail when senha has less than 6 characters', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'Test User',
          email: 'test@example.com',
          senha: '12345',
        })
      ).rejects.toThrow();
    });
  });

  describe('Error Conditions', () => {
    it('should fail when nome is missing', async () => {
      await expect(
        UsuarioModel.create({
          email: 'test@example.com',
          senha: 'senha123',
        })
      ).rejects.toThrow();
    });

    it('should fail when email is missing', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'Test User',
          senha: 'senha123',
        })
      ).rejects.toThrow();
    });

    it('should fail when senha is missing', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'Test User',
          email: 'test@example.com',
        })
      ).rejects.toThrow();
    });

    it('should fail when email is duplicated', async () => {
      const duplicateEmail = 'duplicate@example.com';

      await UsuarioModel.create({
        nome: 'First User',
        email: duplicateEmail,
        senha: 'senha123',
        pinHash: 'hash1',
        pinSalt: 'salt1',
      });

      await expect(
        UsuarioModel.create({
          nome: 'Second User',
          email: duplicateEmail,
          senha: 'senha123',
          pinHash: 'hash2',
          pinSalt: 'salt2',
        })
      ).rejects.toThrow();
    });
  });

  describe('Authentication Fields', () => {
    it('should create usuario with all auth fields', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Auth User',
        email: 'auth@example.com',
        senha: 'senha123',
        pinHash: 'hashed-pin-value',
        pinSalt: 'unique-salt-123',
        biometriaHabilitada: true,
      });

      expect(usuario.pinHash).toBe('hashed-pin-value');
      expect(usuario.pinSalt).toBe('unique-salt-123');
      expect(usuario.biometriaHabilitada).toBe(true);
      expect(usuario.tentativasLoginFalhadas).toBe(0);
      expect(usuario.bloqueadoAte).toBe(null);
    });

    it('should default biometriaHabilitada to false', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'No Bio User',
        email: 'nobio@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      expect(usuario.biometriaHabilitada).toBe(false);
    });

    it('should default tentativasLoginFalhadas to 0', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Zero Attempts User',
        email: 'zero@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      expect(usuario.tentativasLoginFalhadas).toBe(0);
    });

    it('should default bloqueadoAte to null', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Not Locked User',
        email: 'notlocked@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      expect(usuario.bloqueadoAte).toBe(null);
    });

    it('should fail when pinHash is missing', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'No PIN Hash',
          email: 'nopinhash@example.com',
          senha: 'senha123',
          pinSalt: 'salt',
        })
      ).rejects.toThrow();
    });

    it('should fail when pinSalt is missing', async () => {
      await expect(
        UsuarioModel.create({
          nome: 'No PIN Salt',
          email: 'nopinsalt@example.com',
          senha: 'senha123',
          pinHash: 'hash',
        })
      ).rejects.toThrow();
    });

    it('should update ultimoLogin timestamp', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Login User',
        email: 'login@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      const loginDate = new Date();
      usuario.ultimoLogin = loginDate;
      await usuario.save();

      const updated = await UsuarioModel.findById(usuario._id);
      expect(updated?.ultimoLogin).toBeInstanceOf(Date);
      expect(updated?.ultimoLogin?.getTime()).toBeCloseTo(loginDate.getTime(), -2);
    });

    it('should handle failed login attempts increment', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Failed Login',
        email: 'failed@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      usuario.tentativasLoginFalhadas = 3;
      await usuario.save();

      const updated = await UsuarioModel.findById(usuario._id);
      expect(updated?.tentativasLoginFalhadas).toBe(3);
    });

    it('should handle user lock with bloqueadoAte date', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Locked User',
        email: 'locked@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      const LOCK_DURATION_MS = 15 * 60 * 1000;
      const lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      usuario.bloqueadoAte = lockUntil;
      usuario.tentativasLoginFalhadas = 3;
      await usuario.save();

      const updated = await UsuarioModel.findById(usuario._id);
      expect(updated?.bloqueadoAte).toBeInstanceOf(Date);
      expect(updated?.bloqueadoAte?.getTime()).toBeCloseTo(lockUntil.getTime(), -2);
      expect(updated?.tentativasLoginFalhadas).toBe(3);
    });

    it('should support complete lock/unlock flow', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Lock Flow User',
        email: 'lockflow@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
      });

      usuario.tentativasLoginFalhadas = 3;
      const LOCK_DURATION_MS = 15 * 60 * 1000;
      usuario.bloqueadoAte = new Date(Date.now() + LOCK_DURATION_MS);
      await usuario.save();

      const locked = await UsuarioModel.findById(usuario._id);
      expect(locked?.tentativasLoginFalhadas).toBe(3);
      expect(locked?.bloqueadoAte).toBeInstanceOf(Date);

      usuario.tentativasLoginFalhadas = 0;
      usuario.bloqueadoAte = null;
      await usuario.save();

      const unlocked = await UsuarioModel.findById(usuario._id);
      expect(unlocked?.tentativasLoginFalhadas).toBe(0);
      expect(unlocked?.bloqueadoAte).toBe(null);
    });

    it('should toggle biometry on and off', async () => {
      const usuario = await UsuarioModel.create({
        nome: 'Biometry User',
        email: 'bio@example.com',
        senha: 'senha123',
        pinHash: 'hash',
        pinSalt: 'salt',
        biometriaHabilitada: false,
      });

      expect(usuario.biometriaHabilitada).toBe(false);

      usuario.biometriaHabilitada = true;
      await usuario.save();

      const updated = await UsuarioModel.findById(usuario._id);
      expect(updated?.biometriaHabilitada).toBe(true);
    });
  });
});
