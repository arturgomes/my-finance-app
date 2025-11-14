import 'dotenv/config';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import Fastify from 'fastify';
import cron from 'node-cron';
import { env } from './config/env';
import { connectDatabase } from './database/mongodb';
import { generateRecurringBoletos } from './jobs/generate-recurring-boletos.job';
import { startPdfWorker, stopPdfWorker } from './jobs/pdf-processor.worker';
import { updateOverdueBoletos } from './jobs/update-overdue-boletos.job';
import { closeRedisConnection } from './config/redis.config';
import { closePdfQueue } from './services/pdf-queue.service';
import { authRoutes } from './routes/auth.routes';
import { boletoRoutes } from './routes/boleto.routes';
import { budgetRoutes } from './routes/budget.routes';
import { cartaoRoutes } from './routes/cartao.routes';
import { categoriaRoutes } from './routes/categoria.routes';
import { contaRoutes } from './routes/conta.routes';
import { dashboardRoutes } from './routes/dashboard.routes';
import { emprestimoRoutes } from './routes/emprestimo.routes';
import { errorLogRoutes } from './routes/error-log.routes';
import { goalRoutes } from './routes/goal.routes';
import { importacaoRoutes } from './routes/importacao.routes';
import { investimentoRoutes } from './routes/investimento.routes';
import { navigationRoutes } from './routes/navigation.routes';
import { pdfParserRoutes } from './routes/pdf-parser.routes';
import { planRoutes } from './routes/plan.routes';
import { regraCategorizacaoRoutes } from './routes/regras-categorizacao.routes';
import { subscriptionRoutes } from './routes/subscription.routes';
import { transacaoRoutes } from './routes/transacao.routes';

const fastify = Fastify({
  logger: true,
});

await fastify.register(cors, {
  origin: env.FRONTEND_URL,
});

await fastify.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// Conectar ao MongoDB
await connectDatabase();

// Iniciar worker de processamento de PDF
startPdfWorker();

fastify.get('/health', async () => {
  return { status: 'ok', message: 'API está funcionando!' };
});

// Registrar rotas de autenticação
await fastify.register(authRoutes);

// Registrar rotas de categorias
await fastify.register(categoriaRoutes);

// Registrar rotas de contas
await fastify.register(contaRoutes);

// Registrar rotas de cartões
await fastify.register(cartaoRoutes);

// Registrar rotas de empréstimos
await fastify.register(emprestimoRoutes, { prefix: '/emprestimos' });

// Registrar rotas de boletos
await fastify.register(boletoRoutes, { prefix: '/boletos' });

// Registrar rotas de transações
await fastify.register(transacaoRoutes);

// Registrar rotas de planejamento
await fastify.register(budgetRoutes, { prefix: '/budgets' });
await fastify.register(goalRoutes, { prefix: '/goals' });

// Registrar rotas de investimentos
await fastify.register(investimentoRoutes, { prefix: '/investimentos' });

// Registrar rotas de dashboard
await fastify.register(dashboardRoutes);

// Registrar rotas de importação
await fastify.register(importacaoRoutes);
await fastify.register(regraCategorizacaoRoutes);

// Registrar rotas de PDF parser
await fastify.register(pdfParserRoutes, { prefix: '/pdf-parser' });

// Registrar rotas de planos e assinaturas
await fastify.register(planRoutes);
await fastify.register(subscriptionRoutes);
await fastify.register(navigationRoutes);

// Registrar rotas de error logging
await fastify.register(errorLogRoutes);

// Configurar jobs automáticos
if (env.ENABLE_CRON_JOBS) {
  // Job para atualizar boletos vencidos - executa todos os dias às 00:05
  cron.schedule('5 0 * * *', () => {
    fastify.log.info('Executando job: atualizar boletos vencidos');
    updateOverdueBoletos()
      .then((count) => {
        fastify.log.info(`Job concluído: ${count} boletos marcados como vencidos`);
      })
      .catch((error) => {
        fastify.log.error('Erro no job de boletos vencidos:', error);
      });
  });

  // Job para gerar boletos recorrentes - executa todos os dias às 01:00
  cron.schedule('0 1 * * *', () => {
    fastify.log.info('Executando job: gerar boletos recorrentes');
    generateRecurringBoletos()
      .then((count) => {
        fastify.log.info(`Job concluído: ${count} boletos recorrentes gerados`);
      })
      .catch((error) => {
        fastify.log.error('Erro no job de boletos recorrentes:', error);
      });
  });

  fastify.log.info('Jobs automáticos configurados (00:05 e 01:00)');
}

const start = async (): Promise<void> => {
  try {
    await fastify.listen({ port: env.PORT, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async (signal: string): Promise<void> => {
  fastify.log.info(`${signal} received, starting graceful shutdown...`);

  try {
    await stopPdfWorker();
    await closePdfQueue();
    await closeRedisConnection();
    await fastify.close();
    fastify.log.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    fastify.log.error(`Error during graceful shutdown: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

start();
