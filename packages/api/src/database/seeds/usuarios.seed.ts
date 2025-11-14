import bcrypt from 'bcrypt';
import { UsuarioModel } from '../../models/usuario.model';
import { hashPin } from '../../services/auth.service';

/**
 * Seeds test users with known credentials for development
 *
 * Test User Credentials:
 * ------------------------
 * Email: admin@test.com
 * Password: admin123
 * PIN: 123456
 * ------------------------
 */
export async function seedUsuarios() {
  const existingUser = await UsuarioModel.findOne({ email: 'admin@test.com' });

  if (existingUser) {
    console.log('✓ Test user already exists');
    return;
  }

  const PIN = '123456';
  const pinSalt = 'test-salt-for-development';
  const pinHash = hashPin(PIN, pinSalt);
  const senhaHash = await bcrypt.hash('admin123', 10);

  await UsuarioModel.create({
    nome: 'Admin Test',
    email: 'admin@test.com',
    senha: senhaHash,
    pinHash,
    pinSalt,
    biometriaHabilitada: false,
    tentativasLoginFalhadas: 0,
    bloqueadoAte: null,
  });

  console.log('✓ Test user created:');
  console.log('  Email: admin@test.com');
  console.log('  Password: admin123');
  console.log('  PIN: 123456');
}
