import { addMonths, format } from 'date-fns';
import { BoletoModel } from '../models/boleto.model';
import { generateNextBoleto } from '../services/boleto.service';
import { logger } from '../utils/logger.js';

export const generateRecurringBoletos = async (): Promise<number> => {
  const hoje = new Date();
  const proximoMes = addMonths(hoje, 1);

  const boletosRecorrentesPagos = await BoletoModel.find({
    recorrente: true,
    status: 'pago',
  });

  let gerados = 0;

  for (const boleto of boletosRecorrentesPagos) {
    try {
      const proximoMesReferencia = format(proximoMes, 'MM/yyyy');

      const jaExiste = await BoletoModel.findOne({
        usuarioId: boleto.usuarioId,
        fornecedor: boleto.fornecedor,
        tipo: boleto.tipo,
        mesReferencia: proximoMesReferencia,
        status: { $ne: 'cancelado' },
      });

      if (!jaExiste) {
        await generateNextBoleto(boleto._id);
        gerados++;
      }
    } catch (error) {
      logger.error(`Erro ao gerar próximo boleto para ${boleto._id}:`, error);
    }
  }

  return gerados;
};
