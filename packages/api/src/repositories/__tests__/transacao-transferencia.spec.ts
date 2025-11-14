import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoriaModel } from '../../models/categoria.model';
import { ContaModel } from '../../models/conta.model';
import { TransacaoModel } from '../../models/transacao.model';
import type { CategoriaId, ContaId, UsuarioId } from '../../models/types/branded-ids';
import { UsuarioModel } from '../../models/usuario.model';
import {
  cancelarTransacao,
  createTransacao,
  deleteTransacao,
  efetivarTransacao,
} from '../transacao.repository';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-transferencia';

describe('Transferências - Atualização de Saldo', () => {
  let usuarioId: UsuarioId;
  let categoriaId: CategoriaId;
  let contaOrigemId: ContaId;
  let contaDestinoId: ContaId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);

    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'transferencia-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;

    const categoria = await CategoriaModel.create({
      nome: 'Transferência',
      descricao: 'Categoria de transferência',
      usuarioId,
    });
    categoriaId = categoria._id as CategoriaId;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await TransacaoModel.deleteMany({});
    await ContaModel.deleteMany({});

    const contaOrigem = await ContaModel.create({
      nome: 'Conta Origem',
      tipo: 'corrente',
      saldoInicial: 1000,
      saldoAtual: 1000,
      usuarioId,
    });
    contaOrigemId = contaOrigem._id as ContaId;

    const contaDestino = await ContaModel.create({
      nome: 'Conta Destino',
      tipo: 'poupanca',
      saldoInicial: 500,
      saldoAtual: 500,
      usuarioId,
    });
    contaDestinoId = contaDestino._id as ContaId;
  });

  it('should update both accounts when creating efetivada transferencia', async () => {
    const VALOR_TRANSFERENCIA = 200;
    const SALDO_ORIGEM_INICIAL = 1000;
    const SALDO_DESTINO_INICIAL = 500;

    await createTransacao({
      descricao: 'Transferência PIX',
      valor: VALOR_TRANSFERENCIA,
      data: new Date(),
      tipo: 'transferencia',
      meioPagamento: 'pix',
      categoriaId,
      contaId: contaOrigemId,
      contaDestinoId,
      usuarioId,
      status: 'efetivada',
      recorrente: false,
      parcelada: false,
      tags: [],
    });

    const contaOrigem = await ContaModel.findById(contaOrigemId);
    const contaDestino = await ContaModel.findById(contaDestinoId);

    expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL - VALOR_TRANSFERENCIA);
    expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL + VALOR_TRANSFERENCIA);
  });

  it('should update both accounts when efetivating pending transferencia', async () => {
    const VALOR_TRANSFERENCIA = 150;
    const SALDO_ORIGEM_INICIAL = 1000;
    const SALDO_DESTINO_INICIAL = 500;

    const transacaoId = await createTransacao({
      descricao: 'Transferência TED',
      valor: VALOR_TRANSFERENCIA,
      data: new Date(),
      tipo: 'transferencia',
      meioPagamento: 'ted_doc',
      categoriaId,
      contaId: contaOrigemId,
      contaDestinoId,
      usuarioId,
      status: 'pendente',
      recorrente: false,
      parcelada: false,
      tags: [],
    });

    await efetivarTransacao(transacaoId);

    const contaOrigem = await ContaModel.findById(contaOrigemId);
    const contaDestino = await ContaModel.findById(contaDestinoId);

    expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL - VALOR_TRANSFERENCIA);
    expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL + VALOR_TRANSFERENCIA);
  });

  it('should revert both accounts when canceling efetivada transferencia', async () => {
    const VALOR_TRANSFERENCIA = 100;
    const SALDO_ORIGEM_INICIAL = 1000;
    const SALDO_DESTINO_INICIAL = 500;

    const transacaoId = await createTransacao({
      descricao: 'Transferência a cancelar',
      valor: VALOR_TRANSFERENCIA,
      data: new Date(),
      tipo: 'transferencia',
      meioPagamento: 'pix',
      categoriaId,
      contaId: contaOrigemId,
      contaDestinoId,
      usuarioId,
      status: 'efetivada',
      recorrente: false,
      parcelada: false,
      tags: [],
    });

    await cancelarTransacao(transacaoId);

    const contaOrigem = await ContaModel.findById(contaOrigemId);
    const contaDestino = await ContaModel.findById(contaDestinoId);

    expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL);
    expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL);
  });

  it('should revert both accounts when deleting efetivada transferencia', async () => {
    const VALOR_TRANSFERENCIA = 250;
    const SALDO_ORIGEM_INICIAL = 1000;
    const SALDO_DESTINO_INICIAL = 500;

    const transacaoId = await createTransacao({
      descricao: 'Transferência a deletar',
      valor: VALOR_TRANSFERENCIA,
      data: new Date(),
      tipo: 'transferencia',
      meioPagamento: 'pix',
      categoriaId,
      contaId: contaOrigemId,
      contaDestinoId,
      usuarioId,
      status: 'efetivada',
      recorrente: false,
      parcelada: false,
      tags: [],
    });

    await deleteTransacao(transacaoId);

    const contaOrigem = await ContaModel.findById(contaOrigemId);
    const contaDestino = await ContaModel.findById(contaDestinoId);

    expect(contaOrigem?.saldoAtual).toBe(SALDO_ORIGEM_INICIAL);
    expect(contaDestino?.saldoAtual).toBe(SALDO_DESTINO_INICIAL);
  });

  it('should update saldo when receiving PIX (receita)', async () => {
    const VALOR_PIX = 300;
    const SALDO_INICIAL = 1000;

    await createTransacao({
      descricao: 'PIX Recebido',
      valor: VALOR_PIX,
      data: new Date(),
      tipo: 'receita',
      meioPagamento: 'pix',
      categoriaId,
      contaId: contaOrigemId,
      usuarioId,
      status: 'efetivada',
      recorrente: false,
      parcelada: false,
      tags: [],
    });

    const conta = await ContaModel.findById(contaOrigemId);
    expect(conta?.saldoAtual).toBe(SALDO_INICIAL + VALOR_PIX);
  });

  it('should update saldo when sending PIX (despesa)', async () => {
    const VALOR_PIX = 150;
    const SALDO_INICIAL = 1000;

    await createTransacao({
      descricao: 'PIX Enviado',
      valor: VALOR_PIX,
      data: new Date(),
      tipo: 'despesa',
      meioPagamento: 'pix',
      categoriaId,
      contaId: contaOrigemId,
      usuarioId,
      status: 'efetivada',
      recorrente: false,
      parcelada: false,
      tags: [],
    });

    const conta = await ContaModel.findById(contaOrigemId);
    expect(conta?.saldoAtual).toBe(SALDO_INICIAL - VALOR_PIX);
  });
});
