import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import { authMiddleware } from '../middleware/auth.middleware';
import type { StatusEmprestimo } from '../models/emprestimo.model';
import type { ContaId, EmprestimoId, UsuarioId } from '../models/types/branded-ids';
import {
  type CreateLoanDTO,
  createLoan,
  deleteLoan,
  getInstallmentsByLoan,
  getLoanById,
  getLoansByUser,
  type LoanFilters,
  payInstallment,
  type UpdateLoanDTO,
  updateLoan,
} from '../services/emprestimo.service';

type CreateLoanBody = {
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: string;
  numeroParcelas: number;
  contaOrigemId?: string;
  observacoes?: string;
};

type UpdateLoanBody = {
  descricao?: string;
  observacoes?: string;
  status?: StatusEmprestimo;
};

type ListLoansQuery = {
  status?: StatusEmprestimo;
};

type PayInstallmentBody = {
  dataPagamento?: string;
  contaId?: string;
};

type AuthenticatedRequest = FastifyRequest & {
  user?: {
    userId: string;
    email: string;
  };
};

const getUserId = (request: AuthenticatedRequest): UsuarioId | null => {
  if (!request.user?.userId) {
    return null;
  }
  return new Types.ObjectId(request.user.userId) as UsuarioId;
};

const handleCreateLoan = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const body = request.body as CreateLoanBody;

  const data: CreateLoanDTO = {
    ...body,
    dataInicio: new Date(body.dataInicio),
    usuarioId,
  };

  try {
    const loan = await createLoan(data);

    reply.status(201).send({
      success: true,
      message: 'Empréstimo criado com sucesso',
      data: loan,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao criar empréstimo',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleListLoans = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const query = request.query as ListLoansQuery;
  const filters: LoanFilters = {};

  if (query.status) {
    filters.status = query.status;
  }

  try {
    const loans = await getLoansByUser(usuarioId, filters);

    reply.status(200).send({
      success: true,
      data: loans,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar empréstimos',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetLoan = async (request: AuthenticatedRequest, reply: FastifyReply): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const loan = await getLoanById(new Types.ObjectId(id) as EmprestimoId);

    if (!loan) {
      reply.status(404).send({ error: 'Empréstimo não encontrado' });
      return;
    }

    if (loan.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    reply.status(200).send({
      success: true,
      data: loan,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao buscar empréstimo',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleUpdateLoan = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };
  const body = request.body as UpdateLoanBody;

  try {
    const existingLoan = await getLoanById(new Types.ObjectId(id) as EmprestimoId);

    if (!existingLoan) {
      reply.status(404).send({ error: 'Empréstimo não encontrado' });
      return;
    }

    if (existingLoan.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const data: UpdateLoanDTO = body;
    const updated = await updateLoan(new Types.ObjectId(id) as EmprestimoId, data);

    reply.status(200).send({
      success: true,
      message: 'Empréstimo atualizado com sucesso',
      data: updated,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao atualizar empréstimo',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleDeleteLoan = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const deleted = await deleteLoan(new Types.ObjectId(id) as EmprestimoId, usuarioId);

    if (!deleted) {
      reply.status(404).send({ error: 'Empréstimo não encontrado' });
      return;
    }

    reply.status(200).send({
      success: true,
      message: 'Empréstimo deletado com sucesso',
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao deletar empréstimo',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handleGetInstallments = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { id } = request.params as { id: string };

  try {
    const loan = await getLoanById(new Types.ObjectId(id) as EmprestimoId);

    if (!loan) {
      reply.status(404).send({ error: 'Empréstimo não encontrado' });
      return;
    }

    if (loan.usuarioId.toString() !== usuarioId.toString()) {
      reply.status(403).send({ error: 'Acesso negado' });
      return;
    }

    const installments = await getInstallmentsByLoan(new Types.ObjectId(id) as EmprestimoId);

    reply.status(200).send({
      success: true,
      data: installments,
    });
  } catch (error) {
    reply.status(500).send({
      error: 'Erro ao listar parcelas',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

const handlePayInstallment = async (
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> => {
  const usuarioId = getUserId(request);

  if (!usuarioId) {
    reply.status(401).send({ error: 'Usuário não autenticado' });
    return;
  }

  const { parcelaId } = request.params as { parcelaId: string };
  const body = request.body as PayInstallmentBody;

  try {
    const dataPagamento = body.dataPagamento ? new Date(body.dataPagamento) : undefined;
    const contaId = body.contaId ? (new Types.ObjectId(body.contaId) as ContaId) : undefined;

    const result = await payInstallment({
      parcelaId,
      dataPagamento,
      contaId,
    });

    reply.status(200).send({
      success: true,
      message: 'Parcela paga com sucesso e transação criada',
      data: result,
    });
  } catch (error) {
    reply.status(400).send({
      error: 'Erro ao pagar parcela',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
};

export const emprestimoRoutes = async (app: FastifyInstance): Promise<void> => {
  app.addHook('onRequest', authMiddleware);

  app.post('/', handleCreateLoan);
  app.get('/', handleListLoans);
  app.get('/:id', handleGetLoan);
  app.put('/:id', handleUpdateLoan);
  app.delete('/:id', handleDeleteLoan);
  app.get('/:id/parcelas', handleGetInstallments);
  app.post('/parcelas/:parcelaId/pagar', handlePayInstallment);
};
