import { CartaoModel } from '../../models/cartao.model';
import { UsuarioModel } from '../../models/usuario.model';

export const seedCartoes = async (): Promise<number> => {
  const usuario = await UsuarioModel.findOne({ email: 'admin@test.com' });

  if (!usuario) {
    console.log('⚠ Usuário de teste não encontrado. Execute seed de usuários primeiro.');
    return 0;
  }

  const existingCartoes = await CartaoModel.countDocuments({ usuarioId: usuario._id });

  if (existingCartoes > 0) {
    console.log(`⚠ ${existingCartoes} cartões já existem para este usuário`);
    return existingCartoes;
  }

  const cartoes = [
    {
      nome: 'Nubank Roxinho',
      tipo: 'credito' as const,
      bandeira: 'mastercard' as const,
      ultimosDigitos: '1234',
      diaFechamento: 15,
      diaVencimento: 23,
      limite: 5000,
      usuarioId: usuario._id,
      ativo: true,
    },
    {
      nome: 'Inter Débito',
      tipo: 'debito' as const,
      bandeira: 'visa' as const,
      ultimosDigitos: '5678',
      usuarioId: usuario._id,
      ativo: true,
    },
    {
      nome: 'C6 Bank',
      tipo: 'credito_debito' as const,
      bandeira: 'mastercard' as const,
      ultimosDigitos: '9012',
      diaFechamento: 10,
      diaVencimento: 18,
      limite: 3000,
      usuarioId: usuario._id,
      ativo: true,
    },
  ];

  await CartaoModel.insertMany(cartoes);

  return cartoes.length;
};
