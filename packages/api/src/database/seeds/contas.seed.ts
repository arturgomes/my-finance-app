import { ContaModel } from '../../models/conta.model';
import { UsuarioModel } from '../../models/usuario.model';

export const seedContas = async (): Promise<number> => {
  const usuario = await UsuarioModel.findOne({ email: 'admin@test.com' });

  if (!usuario) {
    console.log('⚠ Usuário de teste não encontrado. Execute seed de usuários primeiro.');
    return 0;
  }

  const existingContas = await ContaModel.countDocuments({ usuarioId: usuario._id });

  if (existingContas > 0) {
    console.log(`⚠ ${existingContas} contas já existem para este usuário`);
    return existingContas;
  }

  const contas = [
    {
      nome: 'Nubank Conta',
      tipo: 'corrente' as const,
      banco: 'Nubank',
      saldoInicial: 1500,
      saldoAtual: 1500,
      usuarioId: usuario._id,
      ativo: true,
    },
    {
      nome: 'Poupança Inter',
      tipo: 'poupanca' as const,
      banco: 'Banco Inter',
      agencia: '0001',
      numeroConta: '12345-6',
      saldoInicial: 5000,
      saldoAtual: 5000,
      usuarioId: usuario._id,
      ativo: true,
    },
    {
      nome: 'Investimentos XP',
      tipo: 'investimento' as const,
      banco: 'XP Investimentos',
      saldoInicial: 10000,
      saldoAtual: 10000,
      usuarioId: usuario._id,
      ativo: true,
    },
    {
      nome: 'Carteira',
      tipo: 'dinheiro' as const,
      saldoInicial: 200,
      saldoAtual: 200,
      usuarioId: usuario._id,
      ativo: true,
    },
  ];

  await ContaModel.insertMany(contas);

  return contas.length;
};
