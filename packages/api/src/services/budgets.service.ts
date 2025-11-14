import type { IOrcamentoDocument } from '../models/orcamento.model';
import { OrcamentoModel as Orcamento } from '../models/orcamento.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CategoriaId, OrcamentoId, UsuarioId } from '../models/types/branded-ids';

export type CreateOrcamentoDTO = {
  categoriaId: CategoriaId;
  usuarioId: UsuarioId;
  limite: number;
  mes: number;
  ano: number;
};

export type OrcamentoFilters = {
  mes?: number;
  ano?: number;
};

export const createOrcamento = async (data: CreateOrcamentoDTO): Promise<IOrcamentoDocument> => {
  return await Orcamento.create(data);
};

export const getOrcamentoById = async (id: OrcamentoId): Promise<IOrcamentoDocument | null> => {
  return await Orcamento.findById(id);
};

export const getOrcamentosByUser = async (
  usuarioId: UsuarioId,
  filters: OrcamentoFilters = {}
): Promise<IOrcamentoDocument[]> => {
  const query = Orcamento.find({ usuarioId });

  if (filters.mes !== undefined) {
    query.where('mes').equals(filters.mes);
  }

  if (filters.ano !== undefined) {
    query.where('ano').equals(filters.ano);
  }

  return await query.sort({ ano: -1, mes: -1 }).exec();
};

export const updateLimite = async (
  id: OrcamentoId,
  novoLimite: number
): Promise<IOrcamentoDocument | null> => {
  if (novoLimite < 0) {
    throw new Error('Limite não pode ser negativo');
  }

  return await Orcamento.findByIdAndUpdate(
    id,
    { limite: novoLimite },
    { new: true, runValidators: true }
  );
};

export const deleteOrcamento = async (id: OrcamentoId, usuarioId: UsuarioId): Promise<boolean> => {
  const result = await Orcamento.deleteOne({ _id: id, usuarioId });
  return result.deletedCount > 0;
};

export const getConsumo = async (
  categoriaId: CategoriaId,
  usuarioId: UsuarioId,
  mes: number,
  ano: number
): Promise<number> => {
  const startDate = new Date(ano, mes - 1, 1);
  const endDate = new Date(ano, mes, 0, 23, 59, 59, 999);

  const result = await TransacaoModel.aggregate([
    {
      $match: {
        categoriaId,
        usuarioId,
        tipo: 'despesa',
        status: 'efetivada',
        data: {
          $gte: startDate,
          $lte: endDate,
        },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$valor' },
      },
    },
  ]);

  return result.length > 0 ? result[0].total : 0;
};

type CorAlerta = 'verde' | 'amarelo' | 'vermelho' | 'vermelho_escuro';

export type ConsumoOrcamento = {
  orcamento: IOrcamentoDocument;
  consumo: number;
  percentual: number;
  disponivel: number;
  cor: CorAlerta;
};

const determinarCorAlerta = (percentual: number): CorAlerta => {
  if (percentual >= 100) {
    return 'vermelho_escuro';
  }
  if (percentual >= 80) {
    return 'vermelho';
  }
  if (percentual >= 60) {
    return 'amarelo';
  }
  return 'verde';
};

export const calcularConsumoOrcamento = async (id: OrcamentoId): Promise<ConsumoOrcamento> => {
  const orcamento = await getOrcamentoById(id);

  if (!orcamento) {
    throw new Error('Orçamento não encontrado');
  }

  const consumo = await getConsumo(
    orcamento.categoriaId,
    orcamento.usuarioId,
    orcamento.mes,
    orcamento.ano
  );

  const percentual = orcamento.limite > 0 ? (consumo / orcamento.limite) * 100 : 0;
  const disponivel = orcamento.limite - consumo;
  const cor = determinarCorAlerta(percentual);

  return {
    orcamento,
    consumo,
    percentual,
    disponivel,
    cor,
  };
};
