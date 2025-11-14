import type { BandeiraCartao, TipoCartao } from '@my-billings/shared';
import { CartaoModel } from '../models/cartao.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CartaoId, UsuarioId } from '../models/types/branded-ids';
import {
  calcularLimiteDisponivel,
  calcularPercentualLimite,
  getPeriodoFatura,
  verificarAlertaLimite,
} from './invoice.calculator';
import { canDeleteCartao } from './validation.utils';

export type CreateCartaoDTO = {
  nome: string;
  tipo: TipoCartao;
  bandeira: BandeiraCartao;
  ultimosDigitos: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  usuarioId: UsuarioId;
};

export type UpdateCartaoDTO = {
  nome?: string;
  tipo?: TipoCartao;
  bandeira?: BandeiraCartao;
  ultimosDigitos?: string;
  diaVencimento?: number;
  diaFechamento?: number;
  limite?: number;
  ativo?: boolean;
};

export type CartaoFilters = {
  ativo?: boolean;
  tipo?: TipoCartao;
};

export const createCartao = async (data: CreateCartaoDTO) => {
  const cartao = new CartaoModel(data);
  return await cartao.save();
};

export const getCartaoById = async (id: CartaoId) => {
  return await CartaoModel.findById(id);
};

export const getCartoesByUsuario = async (usuarioId: UsuarioId, filters?: CartaoFilters) => {
  const query: Record<string, unknown> = { usuarioId };

  if (filters?.ativo !== undefined) {
    query.ativo = filters.ativo;
  }

  if (filters?.tipo) {
    query.tipo = filters.tipo;
  }

  return await CartaoModel.find(query).sort({ nome: 1 });
};

export const updateCartao = async (id: CartaoId, data: UpdateCartaoDTO) => {
  return await CartaoModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

export const deleteCartao = async (id: CartaoId, usuarioId: UsuarioId): Promise<boolean> => {
  const cartao = await CartaoModel.findOne({ _id: id, usuarioId });

  if (!cartao) {
    return false;
  }

  const canDelete = await canDeleteCartao(id);

  if (!canDelete) {
    throw new Error('Não é possível deletar cartão com transações associadas ou fatura em aberto');
  }

  await CartaoModel.findByIdAndDelete(id);
  return true;
};

export const calcularFatura = async (cartaoId: CartaoId, mesReferencia?: Date): Promise<number> => {
  const cartao = await CartaoModel.findById(cartaoId);

  if (!cartao || !cartao.diaFechamento) {
    return 0;
  }

  const referencia = mesReferencia || new Date();
  const periodo = getPeriodoFatura(cartao.diaFechamento, referencia);

  let total = 0;

  // 1. Transações não parceladas e não recorrentes no período
  const transacoesSimples = await TransacaoModel.find({
    cartaoId,
    data: {
      $gte: periodo.inicio,
      $lte: periodo.fim,
    },
    status: 'efetivada',
    parcelada: { $ne: true },
    recorrente: { $ne: true },
  });

  total += transacoesSimples.reduce((sum, t) => sum + t.valor, 0);

  // 2. Transações parceladas: calcular qual parcela cai no período
  const transacoesParceladas = await TransacaoModel.find({
    cartaoId,
    status: 'efetivada',
    parcelada: true,
  });

  for (const t of transacoesParceladas) {
    if (!t.numeroParcelas || t.numeroParcelas <= 0) {
      continue;
    }

    const valorParcela = t.valor / t.numeroParcelas;
    const dataInicial = new Date(t.data);

    // Verificar se alguma parcela cai no período
    for (let parcela = 1; parcela <= t.numeroParcelas; parcela++) {
      const dataVencimentoParcela = new Date(dataInicial);
      dataVencimentoParcela.setMonth(dataInicial.getMonth() + (parcela - 1));

      if (dataVencimentoParcela >= periodo.inicio && dataVencimentoParcela <= periodo.fim) {
        total += valorParcela;
        break; // Apenas uma parcela por período
      }
    }
  }

  // 3. Transações recorrentes: verificar se ocorrem no período
  const transacoesRecorrentes = await TransacaoModel.find({
    cartaoId,
    status: 'efetivada',
    recorrente: true,
  });

  for (const t of transacoesRecorrentes) {
    const dataInicial = new Date(t.data);

    // Se a transação recorrente já começou antes ou durante o período, incluir
    if (dataInicial <= periodo.fim) {
      total += t.valor;
    }
  }

  return total;
};

export const calcularLimiteDisponivelCartao = async (
  cartaoId: CartaoId,
  mesReferencia?: Date
): Promise<number> => {
  const cartao = await CartaoModel.findById(cartaoId);

  if (!cartao || !cartao.limite) {
    return 0;
  }

  const faturaAtual = await calcularFatura(cartaoId, mesReferencia);

  return calcularLimiteDisponivel(faturaAtual, cartao.limite);
};

export const verificarAlertaLimiteCartao = async (
  cartaoId: CartaoId,
  mesReferencia?: Date
): Promise<boolean> => {
  const cartao = await CartaoModel.findById(cartaoId);

  if (!cartao || !cartao.limite) {
    return false;
  }

  const faturaAtual = await calcularFatura(cartaoId, mesReferencia);

  return verificarAlertaLimite(faturaAtual, cartao.limite);
};

export const calcularPercentualUsoLimite = async (
  cartaoId: CartaoId,
  mesReferencia?: Date
): Promise<number> => {
  const cartao = await CartaoModel.findById(cartaoId);

  if (!cartao || !cartao.limite) {
    return 0;
  }

  const faturaAtual = await calcularFatura(cartaoId, mesReferencia);

  return calcularPercentualLimite(faturaAtual, cartao.limite);
};

type CartaoConsumoMensal = {
  _id: CartaoId;
  nome: string;
  tipo: string;
  bandeira: string;
  ultimosDigitos: string;
  limite?: number;
  consumoMensal: number;
  percentualUtilizado: number;
  alertaLimite: boolean;
  transacoes?: Array<{
    _id: string;
    descricao: string;
    valor: number;
    data: Date;
    categoriaId: string;
    status: string;
  }>;
};

export type ConsumoMensalResponse = {
  mes: string;
  cartoes: CartaoConsumoMensal[];
  totalGeral: number;
};

export const getConsumoMensalByUsuario = async (
  usuarioId: UsuarioId,
  mesReferencia: string,
  includeTransacoes = false
): Promise<ConsumoMensalResponse> => {
  const [ano, mes] = mesReferencia.split('-').map(Number);
  const inicioMes = new Date(Date.UTC(ano, mes - 1, 1));
  const fimMes = new Date(Date.UTC(ano, mes, 0, 23, 59, 59, 999));

  const cartoes = await CartaoModel.find({ usuarioId });

  const cartoesComConsumo: CartaoConsumoMensal[] = [];
  let totalGeral = 0;

  for (const cartao of cartoes) {
    const transacoesSimples = await TransacaoModel.find({
      cartaoId: cartao._id,
      data: { $gte: inicioMes, $lte: fimMes },
      status: 'efetivada',
      parcelada: { $ne: true },
      recorrente: { $ne: true },
    });

    let consumo = transacoesSimples.reduce((sum, t) => sum + t.valor, 0);

    const transacoesParceladas = await TransacaoModel.find({
      cartaoId: cartao._id,
      status: 'efetivada',
      parcelada: true,
    });

    for (const t of transacoesParceladas) {
      if (!t.numeroParcelas || t.numeroParcelas <= 0) {
        continue;
      }

      const valorParcela = t.valor / t.numeroParcelas;
      const dataInicial = new Date(t.data);

      for (let parcela = 1; parcela <= t.numeroParcelas; parcela++) {
        const dataVencimentoParcela = new Date(dataInicial);
        dataVencimentoParcela.setMonth(dataInicial.getMonth() + (parcela - 1));

        if (dataVencimentoParcela >= inicioMes && dataVencimentoParcela <= fimMes) {
          consumo += valorParcela;
          break;
        }
      }
    }

    const transacoesRecorrentes = await TransacaoModel.find({
      cartaoId: cartao._id,
      status: 'efetivada',
      recorrente: true,
    });

    for (const t of transacoesRecorrentes) {
      const dataInicial = new Date(t.data);

      if (dataInicial <= fimMes) {
        consumo += t.valor;
      }
    }

    const percentualUtilizado = cartao.limite ? Math.round((consumo / cartao.limite) * 100) : 0;
    const alertaLimite = cartao.limite ? percentualUtilizado >= 80 : false;

    const cartaoData: CartaoConsumoMensal = {
      _id: cartao._id,
      nome: cartao.nome,
      tipo: cartao.tipo,
      bandeira: cartao.bandeira,
      ultimosDigitos: cartao.ultimosDigitos,
      limite: cartao.limite,
      consumoMensal: consumo,
      percentualUtilizado,
      alertaLimite,
    };

    if (includeTransacoes) {
      const todasTransacoes = await TransacaoModel.find({
        cartaoId: cartao._id,
        data: { $gte: inicioMes, $lte: fimMes },
        status: 'efetivada',
      }).sort({ data: -1 });

      cartaoData.transacoes = todasTransacoes.map((t) => ({
        _id: t._id.toString(),
        descricao: t.descricao,
        valor: t.valor,
        data: t.data,
        categoriaId: t.categoriaId.toString(),
        status: t.status,
      }));
    }

    cartoesComConsumo.push(cartaoData);
    totalGeral += consumo;
  }

  return {
    mes: mesReferencia,
    cartoes: cartoesComConsumo,
    totalGeral,
  };
};
