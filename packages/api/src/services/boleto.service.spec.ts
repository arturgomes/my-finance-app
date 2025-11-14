import { setDate } from 'date-fns';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { BoletoModel } from '../models/boleto.model';
import { CategoriaModel } from '../models/categoria.model';
import { TransacaoModel } from '../models/transacao.model';
import type { BoletoId, CategoriaId, UsuarioId } from '../models/types/branded-ids';
import {
  cancelBoleto,
  createBoleto,
  deleteBoleto,
  generateNextBoleto,
  getBoletoById,
  getBoletosByUser,
  getUpcomingDueDates,
  payBoleto,
  updateBoleto,
} from './boleto.service';

const TEST_MONGODB_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/my-billings-test';

beforeAll(async () => {
  try {
    await mongoose.connect(TEST_MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    await CategoriaModel.create({
      nome: 'Contas a Pagar',
      descricao: 'Boletos e contas recorrentes',
      padrao: true,
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  }
}, 60000);

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    // Clean up collections instead of dropping database (MongoDB Atlas permission)
    await BoletoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
    await CategoriaModel.deleteMany({});
    await mongoose.disconnect();
  }
}, 60000);

beforeEach(async () => {
  await BoletoModel.deleteMany({});
  await TransacaoModel.deleteMany({});
});

describe('createBoleto', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should create a simple non-recurring boleto', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');

    const boleto = await createBoleto({
      descricao: 'Conta de Luz - Janeiro/2025',
      tipo: 'luz',
      valor: 150.0,
      dataVencimento,
      dataEmissao,
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    expect(boleto.descricao).toBe('Conta de Luz - Janeiro/2025');
    expect(boleto.tipo).toBe('luz');
    expect(boleto.valor).toBe(150.0);
    expect(boleto.status).toBe('pendente');
    expect(boleto.recorrente).toBe(false);
  });

  it('should create a recurring boleto with diaVencimentoRecorrente', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');
    const DIA_VENCIMENTO = 10;

    const boleto = await createBoleto({
      descricao: 'Internet - Fevereiro/2025',
      tipo: 'internet',
      valor: 99.9,
      dataVencimento,
      dataEmissao,
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: true,
      diaVencimentoRecorrente: DIA_VENCIMENTO,
      fornecedor: 'NET',
    });

    expect(boleto.recorrente).toBe(true);
    expect(boleto.diaVencimentoRecorrente).toBe(DIA_VENCIMENTO);
    expect(boleto.fornecedor).toBe('NET');
  });

  it('should reject valor <= 0', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');

    await expect(
      createBoleto({
        descricao: 'Test',
        tipo: 'agua',
        valor: 0,
        dataVencimento,
        dataEmissao,
        usuarioId: mockUsuarioId,
        categoriaId: mockCategoriaId,
        recorrente: false,
      })
    ).rejects.toThrow('Valor deve ser maior que zero');
  });

  it('should reject valor > 1000000', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');

    await expect(
      createBoleto({
        descricao: 'Test',
        tipo: 'agua',
        valor: 1000001,
        dataVencimento,
        dataEmissao,
        usuarioId: mockUsuarioId,
        categoriaId: mockCategoriaId,
        recorrente: false,
      })
    ).rejects.toThrow('Valor não pode exceder R$ 1.000.000,00');
  });

  it('should reject recorrente without diaVencimentoRecorrente', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');

    await expect(
      createBoleto({
        descricao: 'Test',
        tipo: 'agua',
        valor: 100,
        dataVencimento,
        dataEmissao,
        usuarioId: mockUsuarioId,
        categoriaId: mockCategoriaId,
        recorrente: true,
      })
    ).rejects.toThrow('Boleto recorrente deve ter dia de vencimento definido');
  });

  it('should reject invalid diaVencimentoRecorrente (< 1)', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');

    await expect(
      createBoleto({
        descricao: 'Test',
        tipo: 'agua',
        valor: 100,
        dataVencimento,
        dataEmissao,
        usuarioId: mockUsuarioId,
        categoriaId: mockCategoriaId,
        recorrente: true,
        diaVencimentoRecorrente: 0,
      })
    ).rejects.toThrow('Dia de vencimento deve estar entre 1 e 31');
  });

  it('should reject invalid diaVencimentoRecorrente (> 31)', async () => {
    const dataVencimento = new Date('2025-02-10');
    const dataEmissao = new Date('2025-01-10');

    await expect(
      createBoleto({
        descricao: 'Test',
        tipo: 'agua',
        valor: 100,
        dataVencimento,
        dataEmissao,
        usuarioId: mockUsuarioId,
        categoriaId: mockCategoriaId,
        recorrente: true,
        diaVencimentoRecorrente: 32,
      })
    ).rejects.toThrow('Dia de vencimento deve estar entre 1 e 31');
  });
});

describe('getBoletoById', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should return boleto by id', async () => {
    const created = await createBoleto({
      descricao: 'Água - Janeiro/2025',
      tipo: 'agua',
      valor: 80,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const found = await getBoletoById(created._id);

    expect(found).not.toBeNull();
    expect(found?.descricao).toBe('Água - Janeiro/2025');
  });

  it('should return null for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId() as BoletoId;
    const found = await getBoletoById(fakeId);

    expect(found).toBeNull();
  });
});

describe('getBoletosByUser', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockUsuarioId2 = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should return all boletos for user', async () => {
    await createBoleto({
      descricao: 'Luz',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    await createBoleto({
      descricao: 'Água',
      tipo: 'agua',
      valor: 50,
      dataVencimento: new Date('2025-02-15'),
      dataEmissao: new Date('2025-01-15'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    await createBoleto({
      descricao: 'Internet',
      tipo: 'internet',
      valor: 80,
      dataVencimento: new Date('2025-02-20'),
      dataEmissao: new Date('2025-01-20'),
      usuarioId: mockUsuarioId2,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const boletos = await getBoletosByUser(mockUsuarioId);

    expect(boletos.length).toBe(2);
    expect(boletos.every((b) => b.usuarioId.toString() === mockUsuarioId.toString())).toBe(true);
  });

  it('should filter by status', async () => {
    await createBoleto({
      descricao: 'Pendente',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const boleto2 = await createBoleto({
      descricao: 'Pago',
      tipo: 'agua',
      valor: 50,
      dataVencimento: new Date('2025-02-15'),
      dataEmissao: new Date('2025-01-15'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    boleto2.status = 'pago';
    await boleto2.save();

    const pendentes = await getBoletosByUser(mockUsuarioId, { status: 'pendente' });
    const pagos = await getBoletosByUser(mockUsuarioId, { status: 'pago' });

    expect(pendentes.length).toBe(1);
    expect(pendentes[0].status).toBe('pendente');
    expect(pagos.length).toBe(1);
    expect(pagos[0].status).toBe('pago');
  });

  it('should filter by tipo', async () => {
    await createBoleto({
      descricao: 'Luz',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    await createBoleto({
      descricao: 'Água',
      tipo: 'agua',
      valor: 50,
      dataVencimento: new Date('2025-02-15'),
      dataEmissao: new Date('2025-01-15'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const luz = await getBoletosByUser(mockUsuarioId, { tipo: 'luz' });

    expect(luz.length).toBe(1);
    expect(luz[0].tipo).toBe('luz');
  });
});

describe('updateBoleto', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should update boleto descricao', async () => {
    const boleto = await createBoleto({
      descricao: 'Old Description',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const updated = await updateBoleto(boleto._id, { descricao: 'New Description' });

    expect(updated?.descricao).toBe('New Description');
  });

  it('should update observacoes', async () => {
    const boleto = await createBoleto({
      descricao: 'Test',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const updated = await updateBoleto(boleto._id, { observacoes: 'Nova observação' });

    expect(updated?.observacoes).toBe('Nova observação');
  });
});

describe('deleteBoleto', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should delete boleto without transacao', async () => {
    const boleto = await createBoleto({
      descricao: 'To Delete',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const result = await deleteBoleto(boleto._id, mockUsuarioId);

    expect(result).toBe(true);

    const found = await BoletoModel.findById(boleto._id);
    expect(found).toBeNull();
  });

  it('should return false for non-existent boleto', async () => {
    const fakeId = new mongoose.Types.ObjectId() as BoletoId;
    const result = await deleteBoleto(fakeId, mockUsuarioId);

    expect(result).toBe(false);
  });

  it('should not delete boleto with transacao', async () => {
    const categoria = await CategoriaModel.findOne({ nome: 'Contas a Pagar' });
    const boleto = await createBoleto({
      descricao: 'With Transaction',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: categoria!._id as CategoriaId,
      recorrente: false,
    });

    await payBoleto({ boletoId: boleto._id, dataPagamento: new Date() });

    await expect(deleteBoleto(boleto._id, mockUsuarioId)).rejects.toThrow(
      'Não é possível deletar boleto com transação associada'
    );
  });
});

describe('payBoleto', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  let categoriaId: CategoriaId;

  beforeEach(async () => {
    const categoria = await CategoriaModel.findOne({ nome: 'Contas a Pagar' });
    categoriaId = categoria!._id as CategoriaId;
  });

  it('should pay boleto and create transacao', async () => {
    const boleto = await createBoleto({
      descricao: 'Luz - Janeiro/2025',
      tipo: 'luz',
      valor: 150,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: false,
    });

    const dataPagamento = new Date('2025-02-08');
    const result = await payBoleto({ boletoId: boleto._id, dataPagamento });

    expect(result.boleto.status).toBe('pago');
    expect(result.boleto.dataPagamento).toEqual(dataPagamento);
    expect(result.boleto.transacaoId).toBeDefined();

    expect(result.transacao.descricao).toBe('Luz - Janeiro/2025');
    expect(result.transacao.valor).toBe(150);
    expect(result.transacao.tipo).toBe('despesa');
    expect(result.transacao.status).toBe('efetivada');
  });

  it('should reject paying already paid boleto', async () => {
    const boleto = await createBoleto({
      descricao: 'Already Paid',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: false,
    });

    await payBoleto({ boletoId: boleto._id, dataPagamento: new Date() });

    await expect(payBoleto({ boletoId: boleto._id, dataPagamento: new Date() })).rejects.toThrow(
      'Boleto já foi pago'
    );
  });

  it('should reject paying canceled boleto', async () => {
    const boleto = await createBoleto({
      descricao: 'Canceled',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: false,
    });

    await cancelBoleto(boleto._id);

    await expect(payBoleto({ boletoId: boleto._id, dataPagamento: new Date() })).rejects.toThrow(
      'Boleto cancelado não pode ser pago'
    );
  });

  it('should generate next boleto for recurring boleto', async () => {
    const DIA_VENCIMENTO = 10;
    const dataVencimento = new Date('2025-02-10');

    const boleto = await createBoleto({
      descricao: 'Internet - Fevereiro/2025',
      tipo: 'internet',
      valor: 99.9,
      dataVencimento,
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: true,
      diaVencimentoRecorrente: DIA_VENCIMENTO,
      fornecedor: 'NET',
      mesReferencia: '02/2025',
    });

    await payBoleto({ boletoId: boleto._id, dataPagamento: new Date() });

    const proximos = await getBoletosByUser(mockUsuarioId, { status: 'pendente' });
    expect(proximos.length).toBe(1);
    expect(proximos[0].mesReferencia).toBe('03/2025');
    expect(proximos[0].dataVencimento.getDate()).toBe(DIA_VENCIMENTO);
  });
});

describe('cancelBoleto', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should cancel pending boleto', async () => {
    const boleto = await createBoleto({
      descricao: 'To Cancel',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const canceled = await cancelBoleto(boleto._id);

    expect(canceled.status).toBe('cancelado');
  });

  it('should not cancel paid boleto', async () => {
    const categoria = await CategoriaModel.findOne({ nome: 'Contas a Pagar' });
    const boleto = await createBoleto({
      descricao: 'Paid',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId: categoria!._id as CategoriaId,
      recorrente: false,
    });

    await payBoleto({ boletoId: boleto._id, dataPagamento: new Date() });

    await expect(cancelBoleto(boleto._id)).rejects.toThrow('Boleto pago não pode ser cancelado');
  });
});

describe('generateNextBoleto', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  let categoriaId: CategoriaId;

  beforeEach(async () => {
    const categoria = await CategoriaModel.findOne({ nome: 'Contas a Pagar' });
    categoriaId = categoria!._id as CategoriaId;
  });

  it('should generate next recurring boleto', async () => {
    const DIA_VENCIMENTO = 15;
    const fevereiro2025 = new Date('2025-02-15');

    const original = await createBoleto({
      descricao: 'Internet',
      tipo: 'internet',
      valor: 99.9,
      dataVencimento: fevereiro2025,
      dataEmissao: new Date('2025-01-15'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: true,
      diaVencimentoRecorrente: DIA_VENCIMENTO,
      fornecedor: 'NET',
      mesReferencia: '02/2025',
    });

    const proximo = await generateNextBoleto(original._id);

    expect(proximo.mesReferencia).toBe('03/2025');
    expect(proximo.dataVencimento.getDate()).toBe(DIA_VENCIMENTO);
    expect(proximo.dataVencimento.getMonth()).toBe(2); // March (0-indexed)
    expect(proximo.status).toBe('pendente');
    expect(proximo.valor).toBe(99.9);
    expect(proximo.tipo).toBe('internet');
    expect(proximo.fornecedor).toBe('NET');
  });

  it('should adjust day 31 to last day of month (February)', async () => {
    const DIA_VENCIMENTO = 31;
    const janeiro2025 = setDate(new Date('2025-01-31'), 31);

    const original = await createBoleto({
      descricao: 'Aluguel',
      tipo: 'aluguel',
      valor: 1500,
      dataVencimento: janeiro2025,
      dataEmissao: new Date('2025-01-01'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: true,
      diaVencimentoRecorrente: DIA_VENCIMENTO,
      mesReferencia: '01/2025',
    });

    const proximo = await generateNextBoleto(original._id);

    expect(proximo.mesReferencia).toBe('02/2025');
    expect(proximo.dataVencimento.getDate()).toBe(28); // Feb 28, 2025
    expect(proximo.dataVencimento.getMonth()).toBe(1); // February (0-indexed)
  });

  it('should reject non-recurring boleto', async () => {
    const boleto = await createBoleto({
      descricao: 'Not Recurring',
      tipo: 'luz',
      valor: 100,
      dataVencimento: new Date('2025-02-10'),
      dataEmissao: new Date('2025-01-10'),
      usuarioId: mockUsuarioId,
      categoriaId,
      recorrente: false,
    });

    await expect(generateNextBoleto(boleto._id)).rejects.toThrow('Boleto não é recorrente');
  });
});

describe('getUpcomingDueDates', () => {
  const mockUsuarioId = new mongoose.Types.ObjectId() as UsuarioId;
  const mockCategoriaId = new mongoose.Types.ObjectId() as CategoriaId;

  it('should return boletos due in next 7 days', async () => {
    const hoje = new Date();
    const em5Dias = new Date(hoje);
    em5Dias.setDate(hoje.getDate() + 5);
    const em10Dias = new Date(hoje);
    em10Dias.setDate(hoje.getDate() + 10);

    await createBoleto({
      descricao: 'Vence em 5 dias',
      tipo: 'luz',
      valor: 100,
      dataVencimento: em5Dias,
      dataEmissao: hoje,
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    await createBoleto({
      descricao: 'Vence em 10 dias',
      tipo: 'agua',
      valor: 50,
      dataVencimento: em10Dias,
      dataEmissao: hoje,
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const proximos = await getUpcomingDueDates(mockUsuarioId, 7);

    expect(proximos.length).toBe(1);
    expect(proximos[0].descricao).toBe('Vence em 5 dias');
  });

  it('should only return pendente boletos', async () => {
    const hoje = new Date();
    const em3Dias = new Date(hoje);
    em3Dias.setDate(hoje.getDate() + 3);

    const pendente = await createBoleto({
      descricao: 'Pendente',
      tipo: 'luz',
      valor: 100,
      dataVencimento: em3Dias,
      dataEmissao: hoje,
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    const pago = await createBoleto({
      descricao: 'Pago',
      tipo: 'agua',
      valor: 50,
      dataVencimento: em3Dias,
      dataEmissao: hoje,
      usuarioId: mockUsuarioId,
      categoriaId: mockCategoriaId,
      recorrente: false,
    });

    pago.status = 'pago';
    await pago.save();

    const proximos = await getUpcomingDueDates(mockUsuarioId, 7);

    expect(proximos.length).toBe(1);
    expect(proximos[0]._id.toString()).toBe(pendente._id.toString());
  });
});
