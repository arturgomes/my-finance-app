import type {
  Indexador,
  LiquidezInvestimento,
  PerfilRisco,
  StatusInvestimento,
  TipoInvestimento,
  TipoRendimento,
} from '@my-billings/shared';
import { CategoriaModel } from '../models/categoria.model';
import {
  type IAporteDocument,
  InvestimentoModel,
  type IRendimentoDocument,
  type IResgateDocument,
} from '../models/investimento.model';
import { MetaModel } from '../models/meta.model';
import { TransacaoModel } from '../models/transacao.model';
import type {
  ContaId,
  InvestimentoId,
  MetaId,
  TransacaoId,
  UsuarioId,
} from '../models/types/branded-ids';
import { atualizarStatusMeta } from './goals.service';
import {
  calcularAliquotaIR,
  calcularGanhoPerda,
  calcularIR,
  calcularRentabilidade,
} from './investment.calculator';
import {
  validarCreateInvestimento,
  validarRegistrarAporte,
  validarRegistrarRendimento,
  validarRegistrarResgate,
  validarUpdateInvestimento,
} from './investment.validation';

// DTOs - Use Date objects (not ISO strings) for internal API service layer
export type CreateInvestimentoDTO = {
  descricao: string;
  tipoInvestimento: TipoInvestimento;
  perfilRisco: PerfilRisco;
  valorAplicado: number;
  valorAtual: number;
  dataAplicacao: Date;
  dataVencimento?: Date;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez: LiquidezInvestimento;
  instituicao?: string;
  contaId?: ContaId;
  metaId?: MetaId;
  observacoes?: string;
  criarTransacao?: boolean;
  usuarioId: UsuarioId;
};

export type UpdateInvestimentoDTO = {
  descricao?: string;
  valorAtual?: number;
  dataVencimento?: Date;
  taxaRendimento?: number;
  indexador?: Indexador;
  liquidez?: LiquidezInvestimento;
  instituicao?: string;
  status?: StatusInvestimento;
  observacoes?: string;
};

export type RegistrarAporteDTO = {
  investimentoId: InvestimentoId;
  usuarioId: UsuarioId;
  data: Date;
  valor: number;
  contaId?: ContaId;
  observacoes?: string;
};

export type RegistrarResgateDTO = {
  investimentoId: InvestimentoId;
  usuarioId: UsuarioId;
  data: Date; // data do resgate
  valorBruto: number;
  tipo: 'parcial' | 'total';
  contaId?: ContaId;
  contaDestinoId?: ContaId;
  observacoes?: string;
};

export type RegistrarRendimentoDTO = {
  investimentoId: InvestimentoId;
  usuarioId: UsuarioId;
  data: Date;
  valor: number;
  tipo: TipoRendimento;
  fonte?: 'manual' | 'automatica';
  observacoes?: string;
};

export type CreateInvestimentoResult = {
  investimento: {
    _id: InvestimentoId;
    descricao: string;
    tipoInvestimento: TipoInvestimento;
    perfilRisco: PerfilRisco;
    valorAplicado: number;
    valorAtual: number;
    dataAplicacao: Date;
    dataVencimento?: Date;
    taxaRendimento?: number;
    status: StatusInvestimento;
    usuarioId: UsuarioId;
    metaId?: MetaId;
  };
  transacao?: {
    _id: TransacaoId;
    tipo: 'despesa';
    valor: number;
    contaId?: string;
    investimentoId?: InvestimentoId;
  };
};

export type InvestimentoFilters = {
  status?: StatusInvestimento;
  tipoInvestimento?: TipoInvestimento;
  perfilRisco?: PerfilRisco;
};

/**
 * Cria um novo investimento
 */
export async function createInvestimento(
  data: CreateInvestimentoDTO
): Promise<CreateInvestimentoResult> {
  // Validar dados
  const errors = validarCreateInvestimento(data);
  if (Object.keys(errors).length > 0) {
    const errorMessage = Object.values(errors).join('; ');
    throw new Error(errorMessage);
  }

  // Criar investimento
  const investimento = new InvestimentoModel({
    descricao: data.descricao,
    tipoInvestimento: data.tipoInvestimento,
    perfilRisco: data.perfilRisco,
    valorAplicado: data.valorAplicado,
    valorAtual: data.valorAtual,
    dataAplicacao: data.dataAplicacao,
    dataVencimento: data.dataVencimento,
    taxaRendimento: data.taxaRendimento,
    indexador: data.indexador,
    liquidez: data.liquidez,
    instituicao: data.instituicao,
    status: 'ativo',
    usuarioId: data.usuarioId,
    contaId: data.contaId,
    metaId: data.metaId,
    observacoes: data.observacoes,
  });

  await investimento.save();

  // Criar transação automática se contaId foi fornecida e criarTransacao=true
  let transacao: CreateInvestimentoResult['transacao'];

  if (data.contaId && data.criarTransacao !== false) {
    // Buscar categoria "Investimentos"
    const categoria = await CategoriaModel.findOne({
      nome: 'Investimentos',
      padrao: true,
    });

    if (!categoria) {
      throw new Error('Categoria "Investimentos" não encontrada');
    }

    const transacaoDoc = await TransacaoModel.create({
      tipo: 'despesa',
      valor: data.valorAplicado,
      data: data.dataAplicacao,
      descricao: `Aplicação: ${data.descricao}`,
      categoriaId: categoria._id,
      contaId: data.contaId,
      investimentoId: investimento._id,
      meioPagamento: 'debito_conta',
      usuarioId: data.usuarioId,
    });

    // Atualizar referência no investimento
    investimento.transacaoInicialId = transacaoDoc._id as TransacaoId;
    await investimento.save();

    transacao = {
      _id: transacaoDoc._id as TransacaoId,
      tipo: 'despesa',
      valor: transacaoDoc.valor,
      contaId: transacaoDoc.contaId?.toString(),
      investimentoId: transacaoDoc.investimentoId as InvestimentoId,
    };
  }

  return {
    investimento: {
      _id: investimento._id as InvestimentoId,
      descricao: investimento.descricao,
      tipoInvestimento: investimento.tipoInvestimento,
      perfilRisco: investimento.perfilRisco,
      valorAplicado: investimento.valorAplicado,
      valorAtual: investimento.valorAtual,
      dataAplicacao: investimento.dataAplicacao,
      dataVencimento: investimento.dataVencimento,
      taxaRendimento: investimento.taxaRendimento,
      status: investimento.status,
      usuarioId: investimento.usuarioId.toString() as unknown as UsuarioId,
      metaId: investimento.metaId?.toString() as unknown as MetaId,
    },
    transacao,
  };
}

/**
 * Busca investimento por ID
 */
export async function getInvestimentoById(id: string | InvestimentoId) {
  return await InvestimentoModel.findById(id);
}

/**
 * Lista investimentos por usuário com filtros opcionais
 */
export async function listInvestimentosByUser(usuarioId: UsuarioId, filters?: InvestimentoFilters) {
  const query: Record<string, unknown> = { usuarioId };

  if (filters?.status) {
    query.status = filters.status;
  }

  if (filters?.tipoInvestimento) {
    query.tipoInvestimento = filters.tipoInvestimento;
  }

  if (filters?.perfilRisco) {
    query.perfilRisco = filters.perfilRisco;
  }

  return await InvestimentoModel.find(query).sort({ dataAplicacao: -1 });
}

/**
 * Registra aporte adicional no investimento
 */
export async function registrarAporte(data: RegistrarAporteDTO) {
  const { investimentoId, usuarioId } = data;
  // Validar dados
  const errors = validarRegistrarAporte(data);
  if (Object.keys(errors).length > 0) {
    const errorMessage = Object.values(errors).join('; ');
    throw new Error(errorMessage);
  }

  // Buscar investimento
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  if (investimento.status !== 'ativo') {
    throw new Error('Não é possível registrar aporte em investimento inativo');
  }

  // Registrar aporte
  investimento.aportes.push({
    valor: data.valor,
    data: new Date(data.data),
    observacoes: data.observacoes,
  } as IAporteDocument);

  // Atualizar valorAplicado e valorAtual
  investimento.valorAplicado += data.valor;
  investimento.valorAtual += data.valor;

  await investimento.save();

  // Criar transação automática se contaId foi fornecida
  let transacao: CreateInvestimentoResult['transacao'];

  if (data.contaId) {
    // Buscar categoria "Investimentos"
    const categoria = await CategoriaModel.findOne({
      nome: 'Investimentos',
      padrao: true,
    });

    if (!categoria) {
      throw new Error('Categoria "Investimentos" não encontrada');
    }

    const transacaoDoc = await TransacaoModel.create({
      tipo: 'despesa',
      valor: data.valor,
      data: new Date(data.data),
      descricao: `Aporte: ${investimento.descricao}`,
      categoriaId: categoria._id,
      contaId: data.contaId,
      investimentoId: investimento._id,
      meioPagamento: 'debito_conta',
      usuarioId,
    });

    transacao = {
      _id: transacaoDoc._id as TransacaoId,
      tipo: 'despesa',
      valor: transacaoDoc.valor,
      contaId: transacaoDoc.contaId?.toString(),
      investimentoId: transacaoDoc.investimentoId as InvestimentoId,
    };
  }

  // Atualizar status da meta se vinculado
  if (investimento.metaId) {
    await atualizarStatusMeta(investimento.metaId);
  }

  return {
    investimento: investimento.toObject(),
    transacao,
  };
}

/**
 * Registra resgate (parcial ou total) do investimento
 */
export async function registrarResgate(data: RegistrarResgateDTO) {
  const { investimentoId, usuarioId } = data;
  // Buscar investimento
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  if (investimento.status !== 'ativo') {
    throw new Error('Não é possível registrar resgate em investimento inativo');
  }

  // Validar resgate com contexto do investimento
  const errors = validarRegistrarResgate(data, {
    valorAtual: investimento.valorAtual,
    dataAplicacao: investimento.dataAplicacao,
  });
  if (Object.keys(errors).length > 0) {
    const errorMessage = Object.values(errors).join('; ');
    throw new Error(errorMessage);
  }

  // Calcular IR
  const aliquotaIR = calcularAliquotaIR(
    investimento.dataAplicacao,
    new Date(data.data),
    investimento.tipoInvestimento
  );

  // Calcular rendimento proporcional ao resgate
  const percentualResgate = data.valorBruto / investimento.valorAtual;
  const ganho = calcularGanhoPerda(investimento.valorAplicado, investimento.valorAtual);
  const rendimentoResgate = ganho * percentualResgate;

  const irRetido = calcularIR(rendimentoResgate, aliquotaIR);
  const valorLiquido = data.valorBruto - irRetido;

  // Registrar resgate
  investimento.resgates.push({
    valorBruto: data.valorBruto,
    valorLiquido,
    impostoRetido: irRetido,
    data: new Date(data.data),
    tipo: data.tipo,
    observacoes: data.observacoes,
  } as IResgateDocument);

  // Atualizar valorAtual
  investimento.valorAtual -= data.valorBruto;

  // Se resgate total, mudar status
  if (data.tipo === 'total' || investimento.valorAtual <= 0.01) {
    investimento.status = 'resgatado';
    investimento.valorAtual = 0;
  }

  await investimento.save();

  // Criar transação de receita se contaId foi fornecida
  let transacao: CreateInvestimentoResult['transacao'];

  if (data.contaDestinoId) {
    // Buscar categoria "Rendimentos de Investimento"
    const categoria = await CategoriaModel.findOne({
      nome: 'Rendimentos de Investimento',
      padrao: true,
    });

    if (!categoria) {
      throw new Error('Categoria "Rendimentos de Investimento" não encontrada');
    }

    const transacaoDoc = await TransacaoModel.create({
      tipo: 'receita',
      valor: valorLiquido,
      data: new Date(data.data),
      descricao: `Resgate ${data.tipo}: ${investimento.descricao}`,
      categoriaId: categoria._id,
      contaId: data.contaDestinoId,
      investimentoId: investimento._id,
      meioPagamento: 'ted_doc',
      usuarioId,
    });

    transacao = {
      _id: transacaoDoc._id as TransacaoId,
      tipo: 'despesa',
      valor: transacaoDoc.valor,
      contaId: transacaoDoc.contaId?.toString(),
      investimentoId: transacaoDoc.investimentoId as InvestimentoId,
    };
  }

  // Atualizar status da meta se vinculado
  if (investimento.metaId) {
    await atualizarStatusMeta(investimento.metaId);
  }

  return {
    investimento: investimento.toObject(),
    resgate: {
      valorBruto: data.valorBruto,
      valorLiquido,
      irRetido,
      aliquotaIR,
    },
    transacao,
  };
}

/**
 * Registra rendimento no investimento
 */
export async function registrarRendimento(data: RegistrarRendimentoDTO) {
  const { investimentoId, usuarioId } = data;
  // Validar dados
  const errors = validarRegistrarRendimento(data);
  if (Object.keys(errors).length > 0) {
    const errorMessage = Object.values(errors).join('; ');
    throw new Error(errorMessage);
  }

  // Buscar investimento
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  if (investimento.status !== 'ativo') {
    throw new Error('Não é possível registrar rendimento em investimento inativo');
  }

  // Registrar rendimento
  investimento.rendimentos.push({
    valor: data.valor,
    data: new Date(data.data),
    tipo: data.tipo,
    fonte: data.fonte || 'manual',
    observacoes: data.observacoes,
  } as IRendimentoDocument);

  // Atualizar valorAtual
  investimento.valorAtual += data.valor;

  await investimento.save();

  // Atualizar status da meta se vinculado
  if (investimento.metaId) {
    await atualizarStatusMeta(investimento.metaId);
  }

  return {
    investimento: investimento.toObject(),
  };
}

/**
 * Aplica atualizações aos campos do investimento
 */
function aplicarAtualizacoesInvestimento(
  investimento: {
    descricao: string;
    valorAtual: number;
    dataVencimento?: Date;
    taxaRendimento?: number;
    liquidez?: string;
    instituicao?: string;
    observacoes?: string;
  },
  data: UpdateInvestimentoDTO
) {
  if (data.descricao !== undefined) {
    investimento.descricao = data.descricao;
  }
  if (data.valorAtual !== undefined) {
    investimento.valorAtual = data.valorAtual;
  }
  if (data.dataVencimento !== undefined) {
    investimento.dataVencimento = data.dataVencimento ? new Date(data.dataVencimento) : undefined;
  }
  if (data.taxaRendimento !== undefined) {
    investimento.taxaRendimento = data.taxaRendimento;
  }
  if (data.liquidez !== undefined) {
    investimento.liquidez = data.liquidez;
  }
  if (data.instituicao !== undefined) {
    investimento.instituicao = data.instituicao;
  }
  if (data.observacoes !== undefined) {
    investimento.observacoes = data.observacoes;
  }
}

/**
 * Atualiza investimento
 */
export async function updateInvestimento(
  investimentoId: InvestimentoId,
  data: UpdateInvestimentoDTO & { usuarioId: UsuarioId }
) {
  const { usuarioId } = data;
  // Validar dados
  const errors = validarUpdateInvestimento(data);
  if (Object.keys(errors).length > 0) {
    const errorMessage = Object.values(errors).join('; ');
    throw new Error(errorMessage);
  }

  // Buscar investimento
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  // Aplicar atualizações
  aplicarAtualizacoesInvestimento(investimento, data);

  await investimento.save();

  // Atualizar status da meta se vinculado
  if (investimento.metaId) {
    await atualizarStatusMeta(investimento.metaId);
  }

  return investimento.toObject();
}

/**
 * Deleta investimento
 */
export async function deleteInvestimento(data: {
  investimentoId: InvestimentoId;
  usuarioId: UsuarioId;
}) {
  const { investimentoId, usuarioId } = data;
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  // Guardar metaId antes de deletar
  const metaId = investimento.metaId;

  // Deletar investimento
  await InvestimentoModel.deleteOne({ _id: investimentoId });

  // Deletar transações vinculadas
  await TransacaoModel.deleteMany({ investimentoId });

  // Atualizar status da meta se vinculado
  if (metaId) {
    await atualizarStatusMeta(metaId);
  }

  return { success: true };
}

/**
 * Vincula investimento a meta
 */
export async function vincularInvestimentoAMeta(data: {
  investimentoId: InvestimentoId;
  metaId: MetaId;
  usuarioId: UsuarioId;
}) {
  const { investimentoId, metaId, usuarioId } = data;
  // Verificar se meta existe
  const meta = await MetaModel.findOne({ _id: metaId, usuarioId });
  if (!meta) {
    throw new Error('Meta não encontrada');
  }

  // Verificar se investimento existe
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  // Vincular
  investimento.metaId = metaId;
  await investimento.save();

  // Atualizar status da meta
  await atualizarStatusMeta(metaId);

  return {
    investimento: investimento.toObject(),
    meta: meta.toObject(),
  };
}

/**
 * Desvincula investimento de meta
 */
export async function desvincularInvestimentoDeMeta(data: {
  investimentoId: InvestimentoId;
  usuarioId: UsuarioId;
}) {
  const { investimentoId, usuarioId } = data;
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  const metaId = investimento.metaId;

  // Desvincular
  investimento.metaId = undefined;
  await investimento.save();

  // Atualizar status da meta se havia vinculação
  if (metaId) {
    await atualizarStatusMeta(metaId);
  }

  return investimento.toObject();
}

/**
 * Calcula métricas do investimento
 */
export async function calcularMetricas(investimentoId: InvestimentoId, usuarioId: UsuarioId) {
  const investimento = await InvestimentoModel.findOne({
    _id: investimentoId,
    usuarioId,
  });

  if (!investimento) {
    throw new Error('Investimento não encontrado');
  }

  const rentabilidade = calcularRentabilidade(investimento.valorAplicado, investimento.valorAtual);
  const ganhoPerda = calcularGanhoPerda(investimento.valorAplicado, investimento.valorAtual);

  const totalAportes = investimento.aportes.reduce((sum, aporte) => sum + aporte.valor, 0);
  const totalResgates = investimento.resgates.reduce((sum, resgate) => sum + resgate.valorBruto, 0);
  const totalRendimentos = investimento.rendimentos.reduce((sum, rend) => sum + rend.valor, 0);
  const totalIR = investimento.resgates.reduce((sum, resgate) => sum + resgate.impostoRetido, 0);

  return {
    rentabilidade,
    ganhoPerda,
    totalAportes,
    totalResgates,
    totalRendimentos,
    totalIR,
    valorInvestido: investimento.valorAplicado,
    valorAtual: investimento.valorAtual,
  };
}
