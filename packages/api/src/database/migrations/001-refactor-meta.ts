import dotenv from 'dotenv';
import { connect, disconnect } from 'mongoose';
import { MetaModel } from '../../models/meta.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

/**
 * Phase 1: Backup existing metas
 */
async function backupMetas() {
  console.log('📊 Fase 1: Backup de metas existentes');
  const metas = await MetaModel.find({}).lean();
  console.log(`  Encontradas ${metas.length} metas`);

  if (metas.length === 0) {
    return;
  }

  const db = MetaModel.db;
  const backupCollection = db.collection('metas_backup_v001');
  const backupCount = await backupCollection.countDocuments();

  if (backupCount === 0) {
    await backupCollection.insertMany(metas);
    console.log(`  ✓ Backup criado: ${metas.length} documentos em 'metas_backup_v001'`);
  } else {
    console.log(`  ⊙ Backup já existe com ${backupCount} documentos`);
  }
}

/**
 * Phase 2: Add tipoMeta field
 */
async function addTipoMetaField() {
  console.log('\n📊 Fase 2: Adicionar campo tipoMeta');
  const metasWithoutTipoMeta = await MetaModel.countDocuments({
    tipoMeta: { $exists: false },
  });
  console.log(`  Encontradas ${metasWithoutTipoMeta} metas sem tipoMeta`);

  if (metasWithoutTipoMeta === 0) {
    console.log('  ⊙ Todas as metas já possuem tipoMeta');
    return;
  }

  const result = await MetaModel.updateMany(
    { tipoMeta: { $exists: false } },
    { $set: { tipoMeta: 'economizar' } }
  );
  console.log(`  ✓ Adicionado tipoMeta='economizar' em ${result.modifiedCount} documentos`);
}

/**
 * Phase 3: Validate valorAtual
 */
async function validateValorAtual() {
  console.log('\n📊 Fase 3: Validar valorAtual (será removido em migração futura)');
  const metasWithValorAtual = await MetaModel.find({
    valorAtual: { $exists: true },
  }).select('_id valorAtual');

  console.log(`  Encontradas ${metasWithValorAtual.length} metas com valorAtual`);

  if (metasWithValorAtual.length === 0) {
    return;
  }

  const nonZeroValues = metasWithValorAtual.filter((m) => m.valorAtual && m.valorAtual > 0);
  console.log(`  ⚠️  ${nonZeroValues.length} metas têm valorAtual > 0 (serão recalculadas)`);

  if (nonZeroValues.length > 0 && nonZeroValues.length <= 5) {
    console.log('  Exemplos:');
    for (const meta of nonZeroValues.slice(0, 5)) {
      console.log(`    - ID: ${meta._id}, valorAtual: ${meta.valorAtual}`);
    }
  }
}

/**
 * Phase 4: Validate categoriaId
 */
async function validateCategoriaId() {
  console.log('\n📊 Fase 4: Validar categoriaId (será removido em migração futura)');
  const metasWithCategoriaId = await MetaModel.countDocuments({
    categoriaId: { $exists: true, $ne: null },
  });
  console.log(`  Encontradas ${metasWithCategoriaId} metas com categoriaId`);

  if (metasWithCategoriaId > 0) {
    console.log(`  ⚠️  categoriaId será substituído por tipoMeta em migração futura`);
  }
}

/**
 * Print final statistics
 */
async function printStatistics() {
  console.log('\n📊 Estatísticas finais:');
  const totalMetas = await MetaModel.countDocuments();
  const metasPorTipo = await MetaModel.aggregate([
    { $group: { _id: '$tipoMeta', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  console.log(`  Total de metas: ${totalMetas}`);
  console.log('  Metas por tipo:');
  for (const tipo of metasPorTipo) {
    console.log(`    - ${tipo._id}: ${tipo.count}`);
  }
}

/**
 * Migration 001: Refactor Meta Model
 *
 * Changes:
 * 1. Add `tipoMeta` field (default: 'economizar')
 * 2. Backup `valorAtual` field (will be removed in future migration)
 * 3. Log `categoriaId` usage (will be removed in future migration)
 *
 * This is a SAFE migration - no data is deleted yet.
 */
async function refactorMeta() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB\n');

    await backupMetas();
    await addTipoMetaField();
    await validateValorAtual();
    await validateCategoriaId();
    await printStatistics();

    console.log('\n✅ Migração 001 concluída com sucesso!');
    console.log('\n⚠️  IMPORTANTE:');
    console.log('  - Backup criado em "metas_backup_v001"');
    console.log('  - Campo "valorAtual" ainda existe (será removido em migração futura)');
    console.log('  - Campo "categoriaId" ainda existe (será removido em migração futura)');
    console.log(
      '  - Próxima etapa: Implementar calcularProgressoMeta() para substituir valorAtual'
    );
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    throw error;
  } finally {
    await disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
  }
}

/**
 * Rollback function
 */
async function rollbackRefactorMeta() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB\n');

    console.log('⏪ Rollback: Remover campo tipoMeta');
    const result = await MetaModel.updateMany({}, { $unset: { tipoMeta: '' } });
    console.log(`  ✓ Campo tipoMeta removido de ${result.modifiedCount} documentos`);

    console.log('\n✅ Rollback concluído!');
    console.log('⚠️  Para restaurar dados do backup, execute manualmente:');
    console.log('  db.metas.drop()');
    console.log('  db.metas_backup_v001.find().forEach(doc => db.metas.insert(doc))');
  } catch (error) {
    console.error('❌ Erro no rollback:', error);
    throw error;
  } finally {
    await disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
  }
}

const isMainModule = import.meta.url === `file://${process.argv[1]}`;

if (isMainModule) {
  const isRollback = process.argv.includes('--rollback');
  const migrationFn = isRollback ? rollbackRefactorMeta : refactorMeta;

  migrationFn()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { refactorMeta, rollbackRefactorMeta };
