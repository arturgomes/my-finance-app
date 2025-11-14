import type { FastifyInstance } from 'fastify';
import Fastify from 'fastify';
import FormData from 'form-data';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { BoletoModel } from '../src/models/boleto.model';
import { CartaoModel } from '../src/models/cartao.model';
import { CategoriaModel } from '../src/models/categoria.model';
import { ContaModel } from '../src/models/conta.model';
import { ImportacaoModel } from '../src/models/importacao.model';
import { TransacaoModel } from '../src/models/transacao.model';
import type { CartaoId, CategoriaId, UsuarioId } from '../src/models/types/branded-ids';
import { UsuarioModel } from '../src/models/usuario.model';
import { importacaoRoutes } from '../src/routes/importacao.routes';
import { generateToken } from '../src/services/auth.service';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-importacao';

describe('Importacao Routes Integration Tests', () => {
  let fastify: FastifyInstance;
  let usuarioId: UsuarioId;
  let authToken: string;
  let categoriaAlimentacaoId: CategoriaId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);

    const usuario = await UsuarioModel.create({
      nome: 'Test User',
      email: 'importacao-test@example.com',
      senha: 'senha123',
      pinHash: 'hash123',
      pinSalt: 'salt123',
    });
    usuarioId = usuario._id as UsuarioId;

    authToken = generateToken(usuarioId, usuario.email);

    const categoriaAlimentacao = await CategoriaModel.create({
      nome: 'Alimentação',
      descricao: 'Categoria de alimentação',
      usuarioId,
    });
    categoriaAlimentacaoId = categoriaAlimentacao._id as CategoriaId;

    await CategoriaModel.create({
      nome: 'Transporte',
      descricao: 'Categoria de transporte',
      usuarioId,
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await TransacaoModel.deleteMany({});
    await CartaoModel.deleteMany({});
    await ContaModel.deleteMany({});
    await BoletoModel.deleteMany({});
    await ImportacaoModel.deleteMany({});

    fastify = Fastify();
    await fastify.register(importacaoRoutes, { prefix: '' });
  });

  afterEach(async () => {
    await fastify.close();
  });

  describe('POST /upload/cartao', () => {
    it('should successfully import credit card transactions', async () => {
      const DATA = '2025-01-15';
      const TRANSACAO_DESCRICAO = 'Compra Supermercado';
      const TRANSACAO_VALOR = 150.5;
      const CARTAO_BANDEIRA = 'visa';
      const ULTIMOS_DIGITOS = '1234';

      const validData = {
        cartao: {
          bandeira: CARTAO_BANDEIRA,
          ultimosDigitos: ULTIMOS_DIGITOS,
          diaVencimento: 10,
          diaFechamento: 5,
        },
        transacoes: [
          {
            data: DATA,
            descricao: TRANSACAO_DESCRICAO,
            valor: TRANSACAO_VALOR,
            parcelada: false,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-cartao.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.importacaoId).toBeDefined();

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao).toBeDefined();
      expect(importacao?.status).toBe('concluido');
      expect(importacao?.resumo.transacoesCreated).toBe(1);
      expect(importacao?.resumo.cartoesCreated).toBe(1);

      const cartao = await CartaoModel.findOne({ usuarioId });
      expect(cartao).toBeDefined();
      expect(cartao?.bandeira).toBe(CARTAO_BANDEIRA);
      expect(cartao?.ultimosDigitos).toBe(ULTIMOS_DIGITOS);

      const transacoes = await TransacaoModel.find({ usuarioId });
      expect(transacoes).toHaveLength(1);
      expect(transacoes[0].descricao).toBe(TRANSACAO_DESCRICAO);
      expect(transacoes[0].valor).toBe(TRANSACAO_VALOR);
      expect(transacoes[0].tipo).toBe('despesa');
      expect(transacoes[0].meioPagamento).toBe('cartao');
    });

    it('should handle parceladas and create installments', async () => {
      const NUMERO_PARCELAS = 3;
      const VALOR_TOTAL = 300;

      const validData = {
        cartao: {
          bandeira: 'mastercard',
          ultimosDigitos: '5678',
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'Notebook',
            valor: VALOR_TOTAL,
            parcelada: true,
            numeroParcelas: NUMERO_PARCELAS,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-parcelado.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao?.resumo.parcelasCreated).toBe(NUMERO_PARCELAS - 1);

      const transacoes = await TransacaoModel.find({ usuarioId });
      expect(transacoes).toHaveLength(1);
      expect(transacoes[0].parcelada).toBe(true);
      expect(transacoes[0].numeroParcelas).toBe(NUMERO_PARCELAS);
    });

    it('should detect and skip duplicate transactions', async () => {
      const DESCRICAO = 'Posto de Gasolina';
      const VALOR = 200;
      const DATA = '2025-01-15';

      const cartao = await CartaoModel.create({
        nome: 'Cartão Teste',
        tipo: 'credito',
        bandeira: 'elo',
        ultimosDigitos: '9999',
        usuarioId,
      });

      await TransacaoModel.create({
        descricao: DESCRICAO,
        valor: VALOR,
        data: new Date(DATA),
        tipo: 'despesa',
        meioPagamento: 'cartao',
        cartaoId: cartao._id as CartaoId,
        categoriaId: categoriaAlimentacaoId,
        usuarioId,
        recorrente: false,
        parcelada: false,
      });

      const validData = {
        cartao: {
          bandeira: 'elo',
          ultimosDigitos: '9999',
        },
        transacoes: [
          {
            data: DATA,
            descricao: DESCRICAO,
            valor: VALOR,
            parcelada: false,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-duplicates.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao?.registrosDuplicados).toBe(1);
      expect(importacao?.resumo.transacoesCreated).toBe(0);

      const transacoes = await TransacaoModel.find({ usuarioId });
      expect(transacoes).toHaveLength(1);
    });

    it('should reject invalid bandeira', async () => {
      const BANDEIRA_INVALIDA = 'invalid-bandeira';

      const invalidData = {
        cartao: {
          bandeira: BANDEIRA_INVALIDA,
          ultimosDigitos: '1234',
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'Test',
            valor: 100,
            parcelada: false,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-invalid.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Dados inválidos');
      expect(body.validationErrors).toBeDefined();
      expect(body.validationErrors.some((e: string) => e.includes('Bandeira inválida'))).toBe(true);
    });

    it('should reject invalid ultimosDigitos format', async () => {
      const ULTIMOS_DIGITOS_INVALIDO = '123';

      const invalidData = {
        cartao: {
          bandeira: 'visa',
          ultimosDigitos: ULTIMOS_DIGITOS_INVALIDO,
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'Test',
            valor: 100,
            parcelada: false,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-invalid-digits.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.validationErrors.some((e: string) => e.includes('4 dígitos'))).toBe(true);
    });

    it('should prevent duplicate file import', async () => {
      const validData = {
        cartao: {
          bandeira: 'visa',
          ultimosDigitos: '4321',
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'First import',
            valor: 100,
            parcelada: false,
          },
        ],
      };

      const form1 = new FormData();
      form1.append('file', JSON.stringify(validData), {
        filename: 'test-duplicate-file.json',
        contentType: 'application/json',
      });

      const response1 = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form1.getHeaders(),
        },
        payload: form1,
      });

      expect(response1.statusCode).toBe(200);
      const body1 = JSON.parse(response1.body);
      expect(body1.success).toBe(true);

      const form2 = new FormData();
      form2.append('file', JSON.stringify(validData), {
        filename: 'test-duplicate-file.json',
        contentType: 'application/json',
      });

      const response2 = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form2.getHeaders(),
        },
        payload: form2,
      });

      expect(response2.statusCode).toBe(409);
      const body2 = JSON.parse(response2.body);
      expect(body2.error).toBe('Este arquivo já foi importado anteriormente');
      expect(body2.details.arquivoNome).toBe('test-duplicate-file.json');
      expect(body2.details.importacaoId).toBeDefined();
    });

    it('should reject future dates', async () => {
      const DATA_FUTURA = '2030-01-01';

      const invalidData = {
        cartao: {
          bandeira: 'visa',
          ultimosDigitos: '1234',
        },
        transacoes: [
          {
            data: DATA_FUTURA,
            descricao: 'Test Future',
            valor: 100,
            parcelada: false,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-future-date.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.validationErrors.some((e: string) => e.includes('data futura'))).toBe(true);
    });

    it('should reject request without authentication', async () => {
      const validData = {
        cartao: {
          bandeira: 'visa',
          ultimosDigitos: '1234',
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'Test',
            valor: 100,
            parcelada: false,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-no-auth.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/cartao',
        headers: form.getHeaders(),
        payload: form,
      });

      expect(response.statusCode).toBe(401);
      const body = JSON.parse(response.body);
      expect(body.error).toBeDefined();
    });
  });

  describe('POST /upload/extrato', () => {
    it('should successfully import bank statement', async () => {
      const BANCO = 'Banco do Brasil';
      const NUMERO_CONTA = '12345-6';
      const TIPO_CONTA = 'corrente';
      const SALDO_INICIAL = 1000;
      const SALDO_FINAL = 950;
      const TRANSACAO_VALOR = -50;

      const validData = {
        conta: {
          banco: BANCO,
          numeroConta: NUMERO_CONTA,
          tipo: TIPO_CONTA,
        },
        extrato: {
          dataInicio: '2025-01-01',
          dataFim: '2025-01-31',
          saldoInicial: SALDO_INICIAL,
          saldoFinal: SALDO_FINAL,
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'Supermercado',
            valor: TRANSACAO_VALOR,
            tipo: 'despesa',
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-extrato.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/extrato',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao).toBeDefined();
      expect(importacao?.tipo).toBe('extrato');
      expect(importacao?.status).toBe('concluido');
      expect(importacao?.resumo.transacoesCreated).toBe(1);
      expect(importacao?.resumo.contasCreated).toBe(1);

      const conta = await ContaModel.findOne({ usuarioId });
      expect(conta).toBeDefined();
      expect(conta?.banco).toBe(BANCO);
      expect(conta?.numeroConta).toBe(NUMERO_CONTA);
      expect(conta?.saldoAtual).toBe(SALDO_FINAL);

      const transacoes = await TransacaoModel.find({ usuarioId });
      expect(transacoes).toHaveLength(1);
      expect(transacoes[0].valor).toBe(Math.abs(TRANSACAO_VALOR));
    });

    it('should detect balance mismatch', async () => {
      const SALDO_INICIAL = 1000;
      const SALDO_FINAL = 900;
      const TRANSACAO_VALOR = -50;

      const validData = {
        conta: {
          banco: 'Itau',
          numeroConta: '99999-9',
          tipo: 'corrente',
        },
        extrato: {
          dataInicio: '2025-01-01',
          dataFim: '2025-01-31',
          saldoInicial: SALDO_INICIAL,
          saldoFinal: SALDO_FINAL,
        },
        transacoes: [
          {
            data: '2025-01-15',
            descricao: 'Transacao',
            valor: TRANSACAO_VALOR,
            tipo: 'despesa',
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-balance-mismatch.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/extrato',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao?.resumo.balanceMismatch).toBe(true);
      expect(importacao?.resumo.saldoCalculado).toBeDefined();
      expect(importacao?.resumo.saldoEsperado).toBe(SALDO_FINAL);
    });

    it('should reject invalid tipo de conta', async () => {
      const TIPO_INVALIDO = 'invalid-tipo';

      const invalidData = {
        conta: {
          banco: 'Test Bank',
          numeroConta: '12345',
          tipo: TIPO_INVALIDO,
        },
        extrato: {
          dataInicio: '2025-01-01',
          dataFim: '2025-01-31',
          saldoInicial: 1000,
          saldoFinal: 1000,
        },
        transacoes: [],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-invalid-tipo.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/extrato',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.validationErrors.some((e: string) => e.includes('Tipo de conta inválido'))).toBe(
        true
      );
    });

    it('should reject empty transactions array', async () => {
      const invalidData = {
        conta: {
          banco: 'Test Bank',
          numeroConta: '12345',
          tipo: 'corrente',
        },
        extrato: {
          dataInicio: '2025-01-01',
          dataFim: '2025-01-31',
          saldoInicial: 1000,
          saldoFinal: 1000,
        },
        transacoes: [],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-empty-transactions.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/extrato',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(
        body.validationErrors.some((e: string) => e.includes('Nenhuma transação encontrada'))
      ).toBe(true);
    });
  });

  describe('POST /upload/boleto', () => {
    it('should successfully import unpaid boletos', async () => {
      const CODIGO_BARRAS = '34191790010104351004791020150008291070026000';
      const VALOR = 150.5;
      const DESCRICAO = 'Boleto Luz';

      const validData = {
        boletos: [
          {
            codigoBarras: CODIGO_BARRAS,
            valor: VALOR,
            dataVencimento: '2025-02-15',
            descricao: DESCRICAO,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-boletos.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/boleto',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao).toBeDefined();
      expect(importacao?.tipo).toBe('boleto');
      expect(importacao?.resumo.boletosCreated).toBe(1);
      expect(importacao?.resumo.transacoesCreated).toBe(0);

      const boleto = await BoletoModel.findOne({ usuarioId });
      expect(boleto).toBeDefined();
      expect(boleto?.codigoBarras).toBe(CODIGO_BARRAS);
      expect(boleto?.valor).toBe(VALOR);
      expect(boleto?.status).toBe('pendente');
      expect(boleto?.descricao).toBe(DESCRICAO);
    });

    it('should import paid boletos and create transactions', async () => {
      const CODIGO_BARRAS = '34191790010104351004791020150008291070026000';
      const VALOR = 200;
      const DATA_PAGAMENTO = '2025-01-20';

      const conta = await ContaModel.create({
        nome: 'Conta Teste',
        tipo: 'corrente',
        banco: 'Test Bank',
        numeroConta: '12345',
        saldoInicial: 1000,
        saldoAtual: 1000,
        usuarioId,
      });

      const validData = {
        boletos: [
          {
            codigoBarras: CODIGO_BARRAS,
            valor: VALOR,
            dataVencimento: '2025-01-15',
            dataPagamento: DATA_PAGAMENTO,
            descricao: 'Boleto Pago',
            contaPagamento: conta.numeroConta,
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-boletos-paid.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/boleto',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao?.resumo.boletosCreated).toBe(1);
      expect(importacao?.resumo.transacoesCreated).toBe(1);

      const boleto = await BoletoModel.findOne({ usuarioId });
      expect(boleto?.status).toBe('pago');
      expect(boleto?.dataPagamento).toBeDefined();

      const transacao = await TransacaoModel.findOne({ usuarioId });
      expect(transacao).toBeDefined();
      expect(transacao?.valor).toBe(VALOR);
      expect(transacao?.meioPagamento).toBe('boleto');
      expect(transacao?.contaId?.toString()).toBe(conta._id.toString());
    });

    it('should update existing boleto when re-importing with payment', async () => {
      const CODIGO_BARRAS = '34191790010104351004791020150008291070026000';

      const boleto = await BoletoModel.create({
        codigoBarras: CODIGO_BARRAS,
        valor: 100,
        dataVencimento: new Date('2025-01-15'),
        dataEmissao: new Date('2025-01-10'),
        descricao: 'Boleto Original',
        tipo: 'outros',
        status: 'pendente',
        categoriaId: categoriaAlimentacaoId,
        usuarioId,
        recorrente: false,
        anexos: [],
      });

      const validData = {
        boletos: [
          {
            codigoBarras: CODIGO_BARRAS,
            valor: 100,
            dataVencimento: '2025-01-15',
            dataPagamento: '2025-01-20',
            descricao: 'Boleto Original',
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(validData), {
        filename: 'test-boleto-update.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/boleto',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);

      const importacao = await ImportacaoModel.findById(body.data.importacaoId);
      expect(importacao?.resumo.boletosCreated).toBe(0);
      expect(importacao?.resumo.boletosUpdated).toBe(1);

      const updatedBoleto = await BoletoModel.findById(boleto._id);
      expect(updatedBoleto?.status).toBe('pago');
      expect(updatedBoleto?.dataPagamento).toBeDefined();
    });

    it('should reject invalid codigo de barras', async () => {
      const CODIGO_INVALIDO = '123';

      const invalidData = {
        boletos: [
          {
            codigoBarras: CODIGO_INVALIDO,
            valor: 100,
            dataVencimento: '2025-02-15',
            descricao: 'Test',
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-invalid-barcode.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/boleto',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.validationErrors.some((e: string) => e.includes('44 dígitos'))).toBe(true);
    });

    it('should reject zero or negative values', async () => {
      const VALOR_INVALIDO = 0;

      const invalidData = {
        boletos: [
          {
            codigoBarras: '34191790010104351004791020150008291070026000',
            valor: VALOR_INVALIDO,
            dataVencimento: '2025-02-15',
            descricao: 'Test',
          },
        ],
      };

      const form = new FormData();
      form.append('file', JSON.stringify(invalidData), {
        filename: 'test-zero-value.json',
        contentType: 'application/json',
      });

      const response = await fastify.inject({
        method: 'POST',
        url: '/upload/boleto',
        headers: {
          authorization: `Bearer ${authToken}`,
          ...form.getHeaders(),
        },
        payload: form,
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.validationErrors.some((e: string) => e.includes('maior que zero'))).toBe(true);
    });
  });

  describe('GET /importacoes', () => {
    it('should list all user imports', async () => {
      await ImportacaoModel.create([
        {
          usuarioId,
          tipo: 'cartao',
          status: 'concluido',
          arquivoNome: 'import1.json',
          totalRegistros: 5,
          registrosImportados: 5,
          registrosDuplicados: 0,
          registrosErro: 0,
          erros: [],
          resumo: { transacoesCreated: 5 },
        },
        {
          usuarioId,
          tipo: 'extrato',
          status: 'concluido',
          arquivoNome: 'import2.json',
          totalRegistros: 3,
          registrosImportados: 3,
          registrosDuplicados: 0,
          registrosErro: 0,
          erros: [],
          resumo: { transacoesCreated: 3 },
        },
      ]);

      const response = await fastify.inject({
        method: 'GET',
        url: '/importacoes',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(2);
      expect(body.total).toBe(2);
    });

    it('should filter imports by tipo', async () => {
      await ImportacaoModel.create([
        {
          usuarioId,
          tipo: 'cartao',
          status: 'concluido',
          arquivoNome: 'cartao.json',
          totalRegistros: 5,
          registrosImportados: 5,
          registrosDuplicados: 0,
          registrosErro: 0,
          erros: [],
          resumo: { transacoesCreated: 5 },
        },
        {
          usuarioId,
          tipo: 'boleto',
          status: 'concluido',
          arquivoNome: 'boleto.json',
          totalRegistros: 2,
          registrosImportados: 2,
          registrosDuplicados: 0,
          registrosErro: 0,
          erros: [],
          resumo: { boletosCreated: 2 },
        },
      ]);

      const response = await fastify.inject({
        method: 'GET',
        url: '/importacoes?tipo=cartao',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].tipo).toBe('cartao');
    });

    it('should require authentication', async () => {
      const response = await fastify.inject({
        method: 'GET',
        url: '/importacoes',
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /importacoes/:id', () => {
    it('should get import by id', async () => {
      const importacao = await ImportacaoModel.create({
        usuarioId,
        tipo: 'cartao',
        status: 'concluido',
        arquivoNome: 'test.json',
        totalRegistros: 5,
        registrosImportados: 5,
        registrosDuplicados: 0,
        registrosErro: 0,
        erros: [],
        resumo: { transacoesCreated: 5 },
      });

      const response = await fastify.inject({
        method: 'GET',
        url: `/importacoes/${importacao._id}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.id).toBe(importacao._id.toString());
      expect(body.data.arquivoNome).toBe('test.json');
    });

    it('should return 404 for non-existent import', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await fastify.inject({
        method: 'GET',
        url: `/importacoes/${fakeId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(404);
    });

    it('should require authentication', async () => {
      const importacao = await ImportacaoModel.create({
        usuarioId,
        tipo: 'cartao',
        status: 'concluido',
        arquivoNome: 'test.json',
        totalRegistros: 5,
        registrosImportados: 5,
        registrosDuplicados: 0,
        registrosErro: 0,
        erros: [],
        resumo: { transacoesCreated: 5 },
      });

      const response = await fastify.inject({
        method: 'GET',
        url: `/importacoes/${importacao._id}`,
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
