import { CartaoModel } from '../models/cartao.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CartaoId, ContaId } from '../models/types/branded-ids';
import { calcularFatura } from './cartao.service';

export const canDeleteConta = async (contaId: ContaId): Promise<boolean> => {
  const transacoesComoConta = await TransacaoModel.countDocuments({ contaId });

  if (transacoesComoConta > 0) {
    return false;
  }

  const transacoesComoDestino = await TransacaoModel.countDocuments({ contaDestinoId: contaId });

  if (transacoesComoDestino > 0) {
    return false;
  }

  return true;
};

export const canDeleteCartao = async (cartaoId: CartaoId): Promise<boolean> => {
  const cartao = await CartaoModel.findById(cartaoId);

  if (!cartao) {
    return false;
  }

  const faturaAtual = await calcularFatura(cartaoId);

  if (faturaAtual > 0) {
    return false;
  }

  const transacoes = await TransacaoModel.countDocuments({ cartaoId });

  if (transacoes > 0) {
    return false;
  }

  return true;
};
