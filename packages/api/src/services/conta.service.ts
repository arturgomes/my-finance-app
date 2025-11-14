import type { TipoConta } from '@my-billings/shared';
import { ContaModel } from '../models/conta.model';
import type { ContaId, UsuarioId } from '../models/types/branded-ids';
import { canDeleteConta } from './validation.utils';

export type CreateContaDTO = {
  nome: string;
  tipo: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  saldoInicial: number;
  usuarioId: UsuarioId;
};

export type UpdateContaDTO = {
  nome?: string;
  tipo?: TipoConta;
  banco?: string;
  agencia?: string;
  numeroConta?: string;
  ativo?: boolean;
};

export type ContaFilters = {
  ativo?: boolean;
  tipo?: TipoConta;
};

export const createConta = async (data: CreateContaDTO) => {
  const conta = new ContaModel({
    ...data,
    saldoAtual: data.saldoInicial,
  });
  return await conta.save();
};

export const getContaById = async (id: ContaId) => {
  return await ContaModel.findById(id);
};

export const getContasByUsuario = async (usuarioId: UsuarioId, filters?: ContaFilters) => {
  const query: Record<string, unknown> = { usuarioId };

  if (filters?.ativo !== undefined) {
    query.ativo = filters.ativo;
  }

  if (filters?.tipo) {
    query.tipo = filters.tipo;
  }

  return await ContaModel.find(query).sort({ nome: 1 });
};

export const updateConta = async (id: ContaId, data: UpdateContaDTO) => {
  return await ContaModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

export const deleteConta = async (id: ContaId, usuarioId: UsuarioId): Promise<boolean> => {
  const conta = await ContaModel.findOne({ _id: id, usuarioId });

  if (!conta) {
    return false;
  }

  const canDelete = await canDeleteConta(id);

  if (!canDelete) {
    throw new Error('Não é possível deletar conta com transações associadas');
  }

  await ContaModel.findByIdAndDelete(id);
  return true;
};

export const updateSaldo = async (id: ContaId, valor: number): Promise<void> => {
  await ContaModel.findByIdAndUpdate(id, { $inc: { saldoAtual: valor } });
};

export const calcularSaldoConsolidado = async (usuarioId: UsuarioId): Promise<number> => {
  const contas = await ContaModel.find({ usuarioId, ativo: true });
  return contas.reduce((total, conta) => total + conta.saldoAtual, 0);
};
