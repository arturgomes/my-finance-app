import { BoletoModel } from '../models/boleto.model';

export const updateOverdueBoletos = async (): Promise<number> => {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const result = await BoletoModel.updateMany(
    {
      status: 'pendente',
      dataVencimento: { $lt: hoje },
    },
    { status: 'vencido' }
  );

  return result.modifiedCount;
};
