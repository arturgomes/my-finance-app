import 'dotenv/config';
import mongoose from 'mongoose';
import { seedCartoes } from './seeds/cartoes.seed';
import { seedCategorias } from './seeds/categorias.seed';
import { seedContas } from './seeds/contas.seed';
import { seedPlansAndFeatures } from './seeds/plans-features.seed';
import { seedUsuarios } from './seeds/usuarios.seed';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/my-billings';

async function runSeeds() {
  try {
    console.log('Conectando ao MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Conectado ao MongoDB');

    console.log('\nSemeando plans e features...');
    await seedPlansAndFeatures();

    console.log('\nSemeando usuários...');
    await seedUsuarios();

    console.log('\nSemeando categorias...');
    const categoriaCount = await seedCategorias();
    console.log(`✓ ${categoriaCount} categorias criadas/existentes`);

    console.log('\nSemeando contas...');
    const contaCount = await seedContas();
    console.log(`✓ ${contaCount} contas criadas/existentes`);

    console.log('\nSemeando cartões...');
    const cartaoCount = await seedCartoes();
    console.log(`✓ ${cartaoCount} cartões criados/existentes`);

    console.log('\n✓ Seed concluído com sucesso!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Erro ao executar seed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runSeeds();
