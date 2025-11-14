import dotenv from 'dotenv';
import { connect, disconnect } from 'mongoose';
import { TransacaoModel } from '../../models/transacao.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

/**
 * Phase 1: Backup existing transacoes
 */
async function backupTransacoes() {
  console.log('📊 Fase 1: Backup de transações existentes');
  const transacoes = await TransacaoModel.find({}).lean();
  console.log(`  Encontradas ${transacoes.length} transações`);

  if (transacoes.length === 0) {
    return;
  }

  const db = TransacaoModel.db;
  const backupCollection = db.collection('transacoes_backup_v002');
  const backupCount = await backupCollection.countDocuments();

  if (backupCount === 0) {
    await backupCollection.insertMany(transacoes);
    console.log(`  ✓ Backup criado: ${transacoes.length} documentos em 'transacoes_backup_v002'`);
  } else {
    console.log(`  ⊙ Backup já existe com ${backupCount} documentos`);
  }
}

/**
 * Phase 2: Add reservaMeta field (default: false)
 */
async function addReservaMetaField() {
  console.log('\n📊 Fase 2: Adicionar campo reservaMeta');
  const transacoesWithoutReservaMeta = await TransacaoModel.countDocuments({
    reservaMeta: { $exists: false },
  });
  console.log(`  Encontradas ${transacoesWithoutReservaMeta} transações sem reservaMeta`);

  if (transacoesWithoutReservaMeta === 0) {
    console.log('  ⊙ Todas as transações já possuem reservaMeta');
    return;
  }

  const result = await TransacaoModel.updateMany(
    { reservaMeta: { $exists: false } },
    { $set: { reservaMeta: false } }
  );
  console.log(`  ✓ Adicionado reservaMeta=false em ${result.modifiedCount} documentos`);
}

/**
 * Phase 3: Mark existing transactions with metaId as reservaMeta=true
 * (Assumption: all existing transactions linked to metas were reserves)
 */
async function markExistingMetaTransactions() {
  console.log('\n📊 Fase 3: Marcar transações vinculadas a metas como reserva');
  const transacoesComMeta = await TransacaoModel.countDocuments({
    metaId: { $exists: true, $ne: null },
    reservaMeta: false,
  });
  console.log(`  Encontradas ${transacoesComMeta} transações vinculadas a metas`);

  if (transacoesComMeta === 0) {
    console.log('  ⊙ Nenhuma transação vinculada a meta precisa ser atualizada');
    return;
  }

  const result = await TransacaoModel.updateMany(
    {
      metaId: { $exists: true, $ne: null },
      reservaMeta: false,
    },
    { $set: { reservaMeta: true } }
  );
  console.log(`  ✓ Marcadas ${result.modifiedCount} transações como reservaMeta=true`);
}

/**
 * Phase 4: Add compound indexes for efficient queries
 */
async function addIndexes() {
  console.log('\n📊 Fase 4: Adicionar índices compostos');
  const db = TransacaoModel.db;
  const collection = db.collection('transacoes');

  try {
    // Index for queries filtering by metaId and reservaMeta
    await collection.createIndex({ metaId: 1, reservaMeta: 1 }, { name: 'metaId_1_reservaMeta_1' });
    console.log('  ✓ Índice criado: { metaId: 1, reservaMeta: 1 }');

    // Index for queries filtering by metaId, status, and reservaMeta
    await collection.createIndex(
      { metaId: 1, status: 1, reservaMeta: 1 },
      { name: 'metaId_1_status_1_reservaMeta_1' }
    );
    console.log('  ✓ Índice criado: { metaId: 1, status: 1, reservaMeta: 1 }');

    console.log('  ✓ Índices compostos criados com sucesso');
  } catch (error) {
    if ((error as Error).message.includes('already exists')) {
      console.log('  ⊙ Índices já existem');
    } else {
      throw error;
    }
  }
}

/**
 * Print final statistics
 */
async function printStatistics() {
  console.log('\n📊 Estatísticas finais:');
  const totalTransacoes = await TransacaoModel.countDocuments();
  const transacoesComMeta = await TransacaoModel.countDocuments({
    metaId: { $exists: true, $ne: null },
  });
  const transacoesReserva = await TransacaoModel.countDocuments({
    reservaMeta: true,
  });
  const transacoesMetaSemReserva = await TransacaoModel.countDocuments({
    metaId: { $exists: true, $ne: null },
    reservaMeta: false,
  });

  console.log(`  Total de transações: ${totalTransacoes}`);
  console.log(`  Transações com metaId: ${transacoesComMeta}`);
  console.log(`  Transações marcadas como reserva: ${transacoesReserva}`);
  console.log(
    `  Transações com metaId mas sem reserva (tracking only): ${transacoesMetaSemReserva}`
  );
}

/**
 * Migration 002: Add reservaMeta field to Transacao
 *
 * Changes:
 * 1. Add `reservaMeta: boolean` field (default: false)
 * 2. Mark existing transactions with metaId as reservaMeta=true
 * 3. Add compound indexes for efficient queries
 *
 * This migration is SAFE and reversible.
 */
async function addReservaMeta() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB\n');

    await backupTransacoes();
    await addReservaMetaField();
    await markExistingMetaTransactions();
    await addIndexes();
    await printStatistics();

    console.log('\n✅ Migração 002 concluída com sucesso!');
    console.log('\n📝 Resumo:');
    console.log('  - Backup criado em "transacoes_backup_v002"');
    console.log('  - Campo "reservaMeta" adicionado a todas as transações');
    console.log('  - Transações vinculadas a metas marcadas como reserva');
    console.log('  - Índices compostos criados para queries eficientes');
    console.log('\n⚠️  IMPORTANTE:');
    console.log('  - reservaMeta=true: Transação contribui para progresso da meta');
    console.log('  - reservaMeta=false: Transação apenas vinculada (tracking)');
    console.log('  - Próxima etapa: Implementar calcularProgressoMeta() service');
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
async function rollbackAddReservaMeta() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB\n');

    console.log('⏪ Rollback: Remover campo reservaMeta e índices');

    // Remove indexes
    const db = TransacaoModel.db;
    const collection = db.collection('transacoes');

    try {
      await collection.dropIndex('metaId_1_reservaMeta_1');
      console.log('  ✓ Índice removido: { metaId: 1, reservaMeta: 1 }');
    } catch (error) {
      if ((error as Error).message.includes('index not found')) {
        console.log('  ⊙ Índice { metaId: 1, reservaMeta: 1 } não existe');
      } else {
        throw error;
      }
    }

    try {
      await collection.dropIndex('metaId_1_status_1_reservaMeta_1');
      console.log('  ✓ Índice removido: { metaId: 1, status: 1, reservaMeta: 1 }');
    } catch (error) {
      if ((error as Error).message.includes('index not found')) {
        console.log('  ⊙ Índice { metaId: 1, status: 1, reservaMeta: 1 } não existe');
      } else {
        throw error;
      }
    }

    // Remove field
    const result = await TransacaoModel.updateMany({}, { $unset: { reservaMeta: '' } });
    console.log(`  ✓ Campo reservaMeta removido de ${result.modifiedCount} documentos`);

    console.log('\n✅ Rollback concluído!');
    console.log('⚠️  Para restaurar dados do backup, execute manualmente:');
    console.log('  db.transacoes.drop()');
    console.log('  db.transacoes_backup_v002.find().forEach(doc => db.transacoes.insert(doc))');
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
  const migrationFn = isRollback ? rollbackAddReservaMeta : addReservaMeta;

  migrationFn()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { addReservaMeta, rollbackAddReservaMeta };
