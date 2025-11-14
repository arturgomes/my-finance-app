import { CategoriaModel } from '../models/categoria.model';
import type { StatusEmprestimo } from '../models/emprestimo.model';
import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import { TransacaoModel } from '../models/transacao.model';
import type { CategoriaId, ContaId, EmprestimoId, UsuarioId } from '../models/types/branded-ids';
import { generateInstallments } from './loan.calculator';
import { canDeleteLoan, validateLoanData } from './loan.validation';

export type CreateLoanDTO = {
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: Date;
  numeroParcelas: number;
  usuarioId: UsuarioId;
  contaOrigemId?: string;
  observacoes?: string;
};

export type UpdateLoanDTO = {
  descricao?: string;
  observacoes?: string;
  status?: StatusEmprestimo;
};

export type LoanFilters = {
  status?: StatusEmprestimo;
};

export const createLoan = async (data: CreateLoanDTO) => {
  const validation = validateLoanData({
    valorTotal: data.valorTotal,
    taxaJuros: data.taxaJuros,
    numeroParcelas: data.numeroParcelas,
  });

  if (!validation.valid) {
    throw new Error(validation.errors.join('; '));
  }

  const installments = generateInstallments({
    totalAmount: data.valorTotal,
    monthlyInterestRate: data.taxaJuros,
    numberOfInstallments: data.numeroParcelas,
    startDate: data.dataInicio,
  });

  const firstInstallment = installments[0];
  const lastInstallment = installments[installments.length - 1];

  const emprestimo = new EmprestimoModel({
    descricao: data.descricao,
    valorTotal: data.valorTotal,
    taxaJuros: data.taxaJuros,
    dataInicio: data.dataInicio,
    dataFim: lastInstallment.dueDate,
    numeroParcelas: data.numeroParcelas,
    valorParcela: firstInstallment.amount,
    usuarioId: data.usuarioId,
    contaOrigemId: data.contaOrigemId,
    status: 'ativo',
    observacoes: data.observacoes,
  });

  await emprestimo.save();

  const parcelas = installments.map((inst) => ({
    numero: inst.number,
    valor: inst.amount,
    valorPrincipal: inst.principal,
    valorJuros: inst.interest,
    dataVencimento: inst.dueDate,
    status: 'pendente' as const,
    emprestimoId: emprestimo._id,
  }));

  await ParcelaModel.insertMany(parcelas);

  return emprestimo;
};

export const getLoanById = async (id: EmprestimoId) => {
  return await EmprestimoModel.findById(id);
};

export const getLoansByUser = async (usuarioId: UsuarioId, filters?: LoanFilters) => {
  const query: Record<string, unknown> = { usuarioId };

  if (filters?.status) {
    query.status = filters.status;
  }

  return await EmprestimoModel.find(query).sort({ dataInicio: -1 });
};

export const updateLoan = async (id: EmprestimoId, data: UpdateLoanDTO) => {
  return await EmprestimoModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

export const deleteLoan = async (id: EmprestimoId, usuarioId: UsuarioId): Promise<boolean> => {
  const emprestimo = await EmprestimoModel.findOne({ _id: id, usuarioId });

  if (!emprestimo) {
    return false;
  }

  const canDelete = await canDeleteLoan(id);

  if (!canDelete) {
    throw new Error('Não é possível deletar empréstimo com parcelas associadas');
  }

  await EmprestimoModel.findByIdAndDelete(id);
  return true;
};

export const getInstallmentsByLoan = async (emprestimoId: EmprestimoId) => {
  return await ParcelaModel.find({ emprestimoId }).sort({ numero: 1 });
};

export type PayInstallmentOptions = {
  parcelaId: string;
  dataPagamento?: Date;
  contaId?: ContaId;
};

export const payInstallment = async (options: PayInstallmentOptions) => {
  const { parcelaId, dataPagamento, contaId } = options;

  const parcela = await ParcelaModel.findById(parcelaId);

  if (!parcela) {
    throw new Error('Parcela não encontrada');
  }

  if (parcela.status === 'paga') {
    throw new Error('Parcela já foi paga');
  }

  if (parcela.transacaoId) {
    throw new Error('Parcela já possui transação associada. Delete a transação primeiro.');
  }

  const emprestimo = await EmprestimoModel.findById(parcela.emprestimoId);

  if (!emprestimo) {
    throw new Error('Empréstimo não encontrado');
  }

  const categoriaEmprestimos = await CategoriaModel.findOne({
    nome: 'Empréstimos',
  });

  if (!categoriaEmprestimos) {
    throw new Error('Categoria "Empréstimos" não encontrada. Execute o seed de categorias.');
  }

  const contaFinal = contaId || emprestimo.contaOrigemId;

  const transacao = await TransacaoModel.create({
    descricao: `Parcela ${parcela.numero}/${emprestimo.numeroParcelas} - ${emprestimo.descricao}`,
    valor: parcela.valor,
    data: dataPagamento || new Date(),
    dataEfetivacao: dataPagamento || new Date(),
    tipo: 'despesa',
    meioPagamento: contaFinal ? 'debito_conta' : 'dinheiro',
    categoriaId: categoriaEmprestimos._id as CategoriaId,
    contaId: contaFinal,
    usuarioId: emprestimo.usuarioId,
    recorrente: false,
    parcelada: false,
    tags: ['empréstimo', emprestimo.descricao],
    status: 'efetivada',
  });

  parcela.status = 'paga';
  parcela.dataPagamento = dataPagamento || new Date();
  parcela.transacaoId = transacao._id;

  await parcela.save();

  // Verificar se todas as parcelas foram pagas
  const totalParcelas = await ParcelaModel.countDocuments({ emprestimoId: parcela.emprestimoId });
  const parcelasPagas = await ParcelaModel.countDocuments({
    emprestimoId: parcela.emprestimoId,
    status: 'paga',
  });

  if (totalParcelas === parcelasPagas) {
    await EmprestimoModel.findByIdAndUpdate(parcela.emprestimoId, { status: 'quitado' });
  }

  return { parcela, transacao };
};
