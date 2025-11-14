import type { StatusBoleto, TipoBoleto } from '@my-billings/shared';
import { addMonths, format, getDaysInMonth, setDate } from 'date-fns';
import { BoletoModel } from '../models/boleto.model';
import { CategoriaModel } from '../models/categoria.model';
import { TransacaoModel } from '../models/transacao.model';
import type { BoletoId, CategoriaId, ContaId, UsuarioId } from '../models/types/branded-ids';
import { canDeleteBoleto, validateBoletoData } from './boleto.validation';

export type CreateBoletoDTO = {
  descricao: string;
  tipo: TipoBoleto;
  valor: number;
  dataVencimento: Date;
  dataEmissao: Date;
  usuarioId: UsuarioId;
  categoriaId?: CategoriaId;
  recorrente: boolean;
  diaVencimentoRecorrente?: number;
  fornecedor?: string;
  codigoBarras?: string;
  contaId?: ContaId;
  numeroCliente?: string;
  mesReferencia?: string;
  observacoes?: string;
};

export type UpdateBoletoDTO = {
  descricao?: string;
  observacoes?: string;
  status?: StatusBoleto;
};

export type BoletoFilters = {
  status?: StatusBoleto;
  tipo?: TipoBoleto;
  search?: string;
};

export type PayBoletoOptions = {
  boletoId: BoletoId;
  dataPagamento?: Date;
  contaId?: ContaId;
};

export type MarkBoletoAsPaidOptions = {
  boletoId: BoletoId;
  dataPagamento?: Date;
  usuarioId: UsuarioId;
};

export const createBoleto = async (data: CreateBoletoDTO) => {
  const validation = validateBoletoData({
    valor: data.valor,
    dataVencimento: data.dataVencimento,
    recorrente: data.recorrente,
    diaVencimentoRecorrente: data.diaVencimentoRecorrente,
  });

  if (!validation.valid) {
    throw new Error(validation.errors.join('; '));
  }

  let categoriaId = data.categoriaId;

  if (!categoriaId) {
    const categoriaContasAPagar = await CategoriaModel.findOne({
      nome: 'Contas a Pagar',
    });

    if (!categoriaContasAPagar) {
      throw new Error('Categoria "Contas a Pagar" não encontrada. Execute o seed de categorias.');
    }

    categoriaId = categoriaContasAPagar._id as CategoriaId;
  }

  const boleto = new BoletoModel({
    descricao: data.descricao,
    tipo: data.tipo,
    valor: data.valor,
    dataVencimento: data.dataVencimento,
    dataEmissao: data.dataEmissao,
    usuarioId: data.usuarioId,
    categoriaId,
    status: 'pendente',
    recorrente: data.recorrente,
    diaVencimentoRecorrente: data.diaVencimentoRecorrente,
    fornecedor: data.fornecedor,
    codigoBarras: data.codigoBarras,
    contaId: data.contaId,
    numeroCliente: data.numeroCliente,
    mesReferencia: data.mesReferencia,
    observacoes: data.observacoes,
    anexos: [],
  });

  await boleto.save();

  return boleto;
};

export const getBoletoById = async (id: BoletoId) => {
  return await BoletoModel.findById(id);
};

export const getBoletosByUser = async (usuarioId: UsuarioId, filters?: BoletoFilters) => {
  const query: Record<string, unknown> = { usuarioId };

  if (filters?.status) {
    query.status = filters.status;
  }

  if (filters?.tipo) {
    query.tipo = filters.tipo;
  }

  if (filters?.search) {
    query.$or = [
      { descricao: { $regex: filters.search, $options: 'i' } },
      { fornecedor: { $regex: filters.search, $options: 'i' } },
    ];
  }

  return await BoletoModel.find(query).sort({ dataVencimento: -1 });
};

export const updateBoleto = async (id: BoletoId, data: UpdateBoletoDTO) => {
  return await BoletoModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

export const deleteBoleto = async (id: BoletoId, usuarioId: UsuarioId): Promise<boolean> => {
  const boleto = await BoletoModel.findOne({ _id: id, usuarioId });

  if (!boleto) {
    return false;
  }

  const canDelete = await canDeleteBoleto(id);

  if (!canDelete) {
    throw new Error('Não é possível deletar boleto com transação associada');
  }

  await BoletoModel.findByIdAndDelete(id);
  return true;
};

export const payBoleto = async (options: PayBoletoOptions) => {
  const { boletoId, dataPagamento, contaId } = options;

  const boleto = await BoletoModel.findById(boletoId);

  if (!boleto) {
    throw new Error('Boleto não encontrado');
  }

  if (boleto.status === 'pago') {
    throw new Error('Boleto já foi pago');
  }

  if (boleto.status === 'cancelado') {
    throw new Error('Boleto cancelado não pode ser pago');
  }

  if (boleto.transacaoId) {
    throw new Error('Boleto já possui transação associada. Delete a transação primeiro.');
  }

  const categoriaContasAPagar = await CategoriaModel.findOne({
    nome: 'Contas a Pagar',
  });

  if (!categoriaContasAPagar) {
    throw new Error('Categoria "Contas a Pagar" não encontrada. Execute o seed de categorias.');
  }

  const contaFinal = contaId || boleto.contaId;

  const transacao = await TransacaoModel.create({
    descricao: boleto.descricao,
    valor: boleto.valor,
    data: dataPagamento || new Date(),
    dataEfetivacao: dataPagamento || new Date(),
    tipo: 'despesa',
    meioPagamento: contaFinal ? 'debito_conta' : 'boleto',
    categoriaId: categoriaContasAPagar._id as CategoriaId,
    contaId: contaFinal,
    usuarioId: boleto.usuarioId,
    recorrente: false,
    parcelada: false,
    tags: [boleto.tipo, boleto.fornecedor || ''].filter(Boolean),
    status: 'efetivada',
  });

  boleto.status = 'pago';
  boleto.dataPagamento = dataPagamento || new Date();
  boleto.transacaoId = transacao._id;

  await boleto.save();

  if (boleto.recorrente) {
    await generateNextBoleto(boleto._id);
  }

  return { boleto, transacao };
};

export const cancelBoleto = async (id: BoletoId) => {
  const boleto = await BoletoModel.findById(id);

  if (!boleto) {
    throw new Error('Boleto não encontrado');
  }

  if (boleto.status === 'pago') {
    throw new Error('Boleto pago não pode ser cancelado');
  }

  boleto.status = 'cancelado';
  await boleto.save();

  return boleto;
};

export const generateNextBoleto = async (boletoId: BoletoId) => {
  const boletoOriginal = await BoletoModel.findById(boletoId);

  if (!boletoOriginal) {
    throw new Error('Boleto não encontrado');
  }

  if (!boletoOriginal.recorrente) {
    throw new Error('Boleto não é recorrente');
  }

  if (!boletoOriginal.diaVencimentoRecorrente) {
    throw new Error('Dia de vencimento recorrente não definido');
  }

  const proximoMes = addMonths(boletoOriginal.dataVencimento, 1);
  const diaDesejado = boletoOriginal.diaVencimentoRecorrente;
  const diasNoMes = getDaysInMonth(proximoMes);
  const diaAjustado = Math.min(diaDesejado, diasNoMes);

  const proximaDataVencimento = setDate(proximoMes, diaAjustado);
  const proximoMesReferencia = format(proximaDataVencimento, 'MM/yyyy');

  const novoBoleto = await createBoleto({
    descricao: boletoOriginal.descricao,
    tipo: boletoOriginal.tipo,
    valor: boletoOriginal.valor,
    dataVencimento: proximaDataVencimento,
    dataEmissao: new Date(),
    usuarioId: boletoOriginal.usuarioId,
    categoriaId: boletoOriginal.categoriaId,
    recorrente: true,
    diaVencimentoRecorrente: boletoOriginal.diaVencimentoRecorrente,
    fornecedor: boletoOriginal.fornecedor,
    numeroCliente: boletoOriginal.numeroCliente,
    mesReferencia: proximoMesReferencia,
    contaId: boletoOriginal.contaId,
    observacoes: boletoOriginal.observacoes,
  });

  return novoBoleto;
};

export const getUpcomingDueDates = async (usuarioId: UsuarioId, days: number) => {
  const hoje = new Date();
  const dataLimite = new Date(hoje);
  dataLimite.setDate(hoje.getDate() + days);

  return await BoletoModel.find({
    usuarioId,
    status: 'pendente',
    dataVencimento: { $gte: hoje, $lte: dataLimite },
  }).sort({ dataVencimento: 1 });
};

export const markBoletoAsPaid = async (options: MarkBoletoAsPaidOptions) => {
  const { boletoId, dataPagamento, usuarioId } = options;

  const boleto = await BoletoModel.findById(boletoId);

  if (!boleto) {
    throw new Error('Boleto não encontrado');
  }

  if (boleto.usuarioId.toString() !== usuarioId.toString()) {
    throw new Error('Não autorizado');
  }

  if (boleto.status === 'pago') {
    throw new Error('Boleto já foi pago');
  }

  if (boleto.status === 'cancelado') {
    throw new Error('Boleto cancelado não pode ser marcado como pago');
  }

  boleto.status = 'pago';
  boleto.dataPagamento = dataPagamento || boleto.dataVencimento;

  await boleto.save();

  if (boleto.recorrente) {
    await generateNextBoleto(boleto._id);
  }

  return boleto;
};
