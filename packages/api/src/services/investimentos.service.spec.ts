import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { CategoriaModel } from '../models/categoria.model';
import { ContaModel } from '../models/conta.model';
import { InvestimentoModel } from '../models/investimento.model';
import { MetaModel } from '../models/meta.model';
import { TransacaoModel } from '../models/transacao.model';
import type { ContaId, InvestimentoId, MetaId, UsuarioId } from '../models/types/branded-ids';
import type {
  CreateInvestimentoDTO,
  RegistrarAporteDTO,
  RegistrarRendimentoDTO,
  RegistrarResgateDTO,
  UpdateInvestimentoDTO,
} from './investimentos.service';
import {
  calcularMetricas,
  createInvestimento,
  deleteInvestimento,
  desvincularInvestimentoDeMeta,
  getInvestimentoById,
  listInvestimentosByUser,
  registrarAporte,
  registrarRendimento,
  registrarResgate,
  updateInvestimento,
  vincularInvestimentoAMeta,
} from './investimentos.service';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-investimentos';

describe('investimentos.service', () => {
  const testUsuarioId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011') as UsuarioId;
  let testContaId: ContaId;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
  });

  beforeEach(async () => {
    await InvestimentoModel.deleteMany({});
    await TransacaoModel.deleteMany({});
    await CategoriaModel.deleteMany({});
    await ContaModel.deleteMany({});

    // Criar categoria "Investimentos"
    await CategoriaModel.create({
      nome: 'Investimentos',
      descricao: 'Aplicações financeiras',
      padrao: true,
    });

    // Criar conta de teste
    const conta = await ContaModel.create({
      nome: 'Conta Corrente',
      tipo: 'corrente',
      saldoInicial: 10000,
      saldoAtual: 10000,
      usuarioId: testUsuarioId,
    });
    testContaId = conta._id as ContaId;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  describe('createInvestimento', () => {
    const validDTO: CreateInvestimentoDTO = {
      usuarioId: testUsuarioId,
      descricao: 'CDB Banco XYZ - 12 meses',
      tipoInvestimento: 'cdb',
      perfilRisco: 'conservador',
      valorAplicado: 5000,
      valorAtual: 5000,
      dataAplicacao: new Date('2024-01-01'),
      taxaRendimento: 12.5,
      liquidez: 'vencimento',
      dataVencimento: new Date('2025-01-01'),
    };

    test('cria investimento com dados válidos', async () => {
      const result = await createInvestimento(validDTO);

      expect(result.investimento).toBeDefined();
      expect(result.investimento.descricao).toBe(validDTO.descricao);
      expect(result.investimento.tipoInvestimento).toBe(validDTO.tipoInvestimento);
      expect(result.investimento.valorAplicado).toBe(validDTO.valorAplicado);
      expect(result.investimento.valorAtual).toBe(validDTO.valorAtual);
      expect(result.investimento.status).toBe('ativo');
      expect(result.investimento.usuarioId).toBe(testUsuarioId.toString());
    });

    test('cria transação automática quando contaId é fornecida', async () => {
      const dtoComConta = {
        ...validDTO,
        contaId: testContaId,
      };

      const result = await createInvestimento(dtoComConta);

      expect(result.transacao).toBeDefined();
      expect(result.transacao?.tipo).toBe('despesa');
      expect(result.transacao?.valor).toBe(validDTO.valorAplicado);
      expect(result.transacao?.contaId).toBe(testContaId.toString());
      expect(result.transacao?.investimentoId?.toString()).toBe(result.investimento._id.toString());
    });

    test('não cria transação quando contaId não é fornecida', async () => {
      const result = await createInvestimento(validDTO);

      expect(result.transacao).toBeUndefined();
    });

    test('valida descrição obrigatória', async () => {
      const dtoInvalido = { ...validDTO, descricao: '' };

      await expect(createInvestimento(dtoInvalido)).rejects.toThrow('Descrição é obrigatória');
    });

    test('valida valor aplicado positivo', async () => {
      const dtoInvalido = { ...validDTO, valorAplicado: 0 };

      await expect(createInvestimento(dtoInvalido)).rejects.toThrow(
        'Valor aplicado deve ser positivo'
      );
    });

    test('valida data de aplicação válida', async () => {
      const dtoInvalido = { ...validDTO, dataAplicacao: new Date('invalid-date') };

      await expect(createInvestimento(dtoInvalido)).rejects.toThrow('Data de aplicação inválida');
    });

    test('valida data de vencimento posterior à aplicação', async () => {
      const dtoInvalido = {
        ...validDTO,
        dataVencimento: new Date('2023-12-31'), // antes da aplicação
      };

      await expect(createInvestimento(dtoInvalido)).rejects.toThrow(
        'Data de vencimento deve ser posterior à data de aplicação'
      );
    });

    test('permite investimento sem data de vencimento', async () => {
      const dtoSemVencimento = {
        ...validDTO,
        dataVencimento: undefined,
      };

      const result = await createInvestimento(dtoSemVencimento);

      expect(result.investimento).toBeDefined();
      expect(result.investimento.dataVencimento).toBeUndefined();
    });

    test('vincula à meta quando metaId é fornecida', async () => {
      const metaId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439012') as MetaId;
      const dtoComMeta = {
        ...validDTO,
        metaId,
      };

      const result = await createInvestimento(dtoComMeta);

      expect(result.investimento.metaId?.toString()).toBe(metaId.toString());
    });
  });

  describe('getInvestimentoById', () => {
    test('retorna investimento existente', async () => {
      const created = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });

      const found = await getInvestimentoById(created._id);

      expect(found).toBeDefined();
      expect(found?._id.toString()).toBe(created._id.toString());
      expect(found?.descricao).toBe('CDB Teste');
    });

    test('retorna null para ID inexistente', async () => {
      const fakeId = '507f1f77bcf86cd799439099';
      const found = await getInvestimentoById(fakeId);

      expect(found).toBeNull();
    });
  });

  describe('listInvestimentosByUser', () => {
    beforeEach(async () => {
      // Criar múltiplos investimentos de teste
      await InvestimentoModel.create([
        {
          descricao: 'CDB Banco A',
          tipoInvestimento: 'cdb',
          perfilRisco: 'conservador',
          valorAplicado: 5000,
          valorAtual: 5200,
          dataAplicacao: new Date('2024-01-01'),
          liquidez: 'vencimento',
          status: 'ativo',
          usuarioId: testUsuarioId,
        },
        {
          descricao: 'Tesouro Selic',
          tipoInvestimento: 'tesouro_direto',
          perfilRisco: 'conservador',
          valorAplicado: 3000,
          valorAtual: 3100,
          dataAplicacao: new Date('2024-02-01'),
          liquidez: 'd1',
          status: 'ativo',
          usuarioId: testUsuarioId,
        },
        {
          descricao: 'CDB Resgatado',
          tipoInvestimento: 'cdb',
          perfilRisco: 'conservador',
          valorAplicado: 2000,
          valorAtual: 0,
          dataAplicacao: new Date('2023-01-01'),
          liquidez: 'vencimento',
          status: 'resgatado',
          usuarioId: testUsuarioId,
        },
      ]);
    });

    test('lista todos os investimentos do usuário', async () => {
      const investimentos = await listInvestimentosByUser(testUsuarioId);

      expect(investimentos).toHaveLength(3);
    });

    test('filtra por status', async () => {
      const ativos = await listInvestimentosByUser(testUsuarioId, { status: 'ativo' });

      expect(ativos).toHaveLength(2);
      expect(ativos.every((inv) => inv.status === 'ativo')).toBe(true);
    });

    test('filtra por tipo de investimento', async () => {
      const cdbs = await listInvestimentosByUser(testUsuarioId, { tipoInvestimento: 'cdb' });

      expect(cdbs).toHaveLength(2);
      expect(cdbs.every((inv) => inv.tipoInvestimento === 'cdb')).toBe(true);
    });

    test('filtra por perfil de risco', async () => {
      const conservadores = await listInvestimentosByUser(testUsuarioId, {
        perfilRisco: 'conservador',
      });

      expect(conservadores).toHaveLength(3);
      expect(conservadores.every((inv) => inv.perfilRisco === 'conservador')).toBe(true);
    });

    test('ordena por data de aplicação (mais recente primeiro)', async () => {
      const investimentos = await listInvestimentosByUser(testUsuarioId);

      expect(investimentos[0].descricao).toBe('Tesouro Selic'); // 2024-02-01
      expect(investimentos[1].descricao).toBe('CDB Banco A'); // 2024-01-01
      expect(investimentos[2].descricao).toBe('CDB Resgatado'); // 2023-01-01
    });
  });

  describe('registrarAporte', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const created = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });
      investimentoId = created._id as InvestimentoId;

      // Criar categoria "Rendimentos de Investimento"
      await CategoriaModel.create({
        nome: 'Rendimentos de Investimento',
        descricao: 'Rendimentos e resgates',
        padrao: true,
      });
    });

    test('registra aporte e atualiza valores', async () => {
      const aporteDTO: RegistrarAporteDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: 1000,
        data: new Date('2024-06-01'),
      };

      const result = await registrarAporte(aporteDTO);

      expect(result.investimento.valorAplicado).toBe(6000);
      expect(result.investimento.valorAtual).toBe(6000);
      expect(result.investimento.aportes).toHaveLength(1);
      expect(result.investimento.aportes[0].valor).toBe(1000);
    });

    test('cria transação quando contaId é fornecida', async () => {
      const aporteDTO: RegistrarAporteDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: 1000,
        data: new Date('2024-06-01'),
        contaId: testContaId,
      };

      const result = await registrarAporte(aporteDTO);

      expect(result.transacao).toBeDefined();
      expect(result.transacao?.tipo).toBe('despesa');
      expect(result.transacao?.valor).toBe(1000);
    });

    test('não permite aporte em investimento inativo', async () => {
      await InvestimentoModel.findByIdAndUpdate(investimentoId, { status: 'resgatado' });

      const aporteDTO: RegistrarAporteDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: 1000,
        data: new Date('2024-06-01'),
      };

      await expect(registrarAporte(aporteDTO)).rejects.toThrow(
        'Não é possível registrar aporte em investimento inativo'
      );
    });

    test('valida valor positivo', async () => {
      const aporteDTO: RegistrarAporteDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: 0,
        data: new Date('2024-06-01'),
      };

      await expect(registrarAporte(aporteDTO)).rejects.toThrow('Valor do aporte deve ser positivo');
    });
  });

  describe('registrarResgate', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const created = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5500,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });
      investimentoId = created._id as InvestimentoId;

      // Criar categoria "Rendimentos de Investimento"
      await CategoriaModel.create({
        nome: 'Rendimentos de Investimento',
        descricao: 'Rendimentos e resgates',
        padrao: true,
      });
    });

    test('registra resgate parcial com cálculo de IR', async () => {
      const resgateDTO: RegistrarResgateDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valorBruto: 2000,
        tipo: 'parcial',
        data: new Date('2024-07-01'), // 180 dias depois
      };

      const result = await registrarResgate(resgateDTO);

      expect(result.investimento.valorAtual).toBeLessThan(5500);
      expect(result.investimento.resgates).toHaveLength(1);
      expect(result.resgate.valorBruto).toBe(2000);
      expect(result.resgate.irRetido).toBeGreaterThanOrEqual(0);
      expect(result.resgate.valorLiquido).toBeLessThanOrEqual(2000);
      expect(result.investimento.status).toBe('ativo');
    });

    test('registra resgate total e muda status', async () => {
      const resgateDTO: RegistrarResgateDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valorBruto: 5500,
        tipo: 'total',
        data: new Date('2024-07-01'),
      };

      const result = await registrarResgate(resgateDTO);

      expect(result.investimento.valorAtual).toBe(0);
      expect(result.investimento.status).toBe('resgatado');
    });

    test('cria transação de receita quando contaId é fornecida', async () => {
      const resgateDTO: RegistrarResgateDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valorBruto: 2000,
        tipo: 'parcial',
        data: new Date('2024-07-01'),
        contaDestinoId: testContaId,
      };

      const result = await registrarResgate(resgateDTO);

      expect(result.transacao).toBeDefined();
    });

    test('não permite resgate em investimento inativo', async () => {
      await InvestimentoModel.findByIdAndUpdate(investimentoId, { status: 'resgatado' });

      const resgateDTO: RegistrarResgateDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valorBruto: 1000,
        tipo: 'parcial',
        data: new Date('2024-07-01'),
      };

      await expect(registrarResgate(resgateDTO)).rejects.toThrow(
        'Não é possível registrar resgate em investimento inativo'
      );
    });

    test('não permite resgate maior que valorAtual', async () => {
      const resgateDTO: RegistrarResgateDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valorBruto: 10000, // maior que 5500
        tipo: 'parcial',
        data: new Date('2024-07-01'),
      };

      await expect(registrarResgate(resgateDTO)).rejects.toThrow(
        'Valor do resgate não pode exceder o valor atual do investimento'
      );
    });
  });

  describe('registrarRendimento', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const created = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });
      investimentoId = created._id as InvestimentoId;
    });

    test('registra rendimento positivo', async () => {
      const rendimentoDTO: RegistrarRendimentoDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: 250,
        data: new Date('2024-06-01'),
        tipo: 'juros',
      };

      const result = await registrarRendimento(rendimentoDTO);

      expect(result.investimento.valorAtual).toBe(5250);
      expect(result.investimento.rendimentos).toHaveLength(1);
      expect(result.investimento.rendimentos[0].valor).toBe(250);
      expect(result.investimento.rendimentos[0].tipo).toBe('juros');
    });

    test('registra rendimento negativo (perda)', async () => {
      const rendimentoDTO: RegistrarRendimentoDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: -500,
        data: new Date('2024-06-01'),
        tipo: 'valorizacao',
      };

      const result = await registrarRendimento(rendimentoDTO);

      expect(result.investimento.valorAtual).toBe(4500);
      expect(result.investimento.rendimentos).toHaveLength(1);
      expect(result.investimento.rendimentos[0].valor).toBe(-500);
    });

    test('não permite rendimento em investimento inativo', async () => {
      await InvestimentoModel.findByIdAndUpdate(investimentoId, { status: 'resgatado' });

      const rendimentoDTO: RegistrarRendimentoDTO = {
        investimentoId,
        usuarioId: testUsuarioId,
        valor: 250,
        data: new Date('2024-06-01'),
        tipo: 'juros',
      };

      await expect(registrarRendimento(rendimentoDTO)).rejects.toThrow(
        'Não é possível registrar rendimento em investimento inativo'
      );
    });
  });

  describe('updateInvestimento', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const created = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });
      investimentoId = created._id as InvestimentoId;
    });

    test('atualiza valorAtual', async () => {
      const updateDTO: UpdateInvestimentoDTO & { usuarioId: UsuarioId } = {
        usuarioId: testUsuarioId,
        valorAtual: 5250,
      };

      const updated = await updateInvestimento(investimentoId, updateDTO);

      expect(updated.valorAtual).toBe(5250);
    });

    test('atualiza descrição', async () => {
      const updateDTO: UpdateInvestimentoDTO & { usuarioId: UsuarioId } = {
        usuarioId: testUsuarioId,
        descricao: 'CDB Banco XYZ Atualizado',
      };

      const updated = await updateInvestimento(investimentoId, updateDTO);

      expect(updated.descricao).toBe('CDB Banco XYZ Atualizado');
    });

    test('atualiza taxaRendimento', async () => {
      const updateDTO: UpdateInvestimentoDTO & { usuarioId: UsuarioId } = {
        usuarioId: testUsuarioId,
        taxaRendimento: 13.5,
      };

      const updated = await updateInvestimento(investimentoId, updateDTO);

      expect(updated.taxaRendimento).toBe(13.5);
    });

    test('atualiza múltiplos campos', async () => {
      const updateDTO: UpdateInvestimentoDTO & { usuarioId: UsuarioId } = {
        usuarioId: testUsuarioId,
        descricao: 'Novo Nome',
        valorAtual: 5300,
        instituicao: 'Banco ABC',
      };

      const updated = await updateInvestimento(investimentoId, updateDTO);

      expect(updated.descricao).toBe('Novo Nome');
      expect(updated.valorAtual).toBe(5300);
      expect(updated.instituicao).toBe('Banco ABC');
    });

    test('não encontra investimento de outro usuário', async () => {
      const outroUsuarioId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as UsuarioId;
      const updateDTO: UpdateInvestimentoDTO & { usuarioId: UsuarioId } = {
        usuarioId: outroUsuarioId,
        valorAtual: 5250,
      };

      await expect(updateInvestimento(investimentoId, updateDTO)).rejects.toThrow(
        'Investimento não encontrado'
      );
    });
  });

  describe('deleteInvestimento', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const created = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });
      investimentoId = created._id as InvestimentoId;
    });

    test('deleta investimento e suas transações', async () => {
      // Buscar categoria "Investimentos"
      const categoria = await CategoriaModel.findOne({ nome: 'Investimentos', padrao: true });

      // Criar transação vinculada
      await TransacaoModel.create({
        tipo: 'despesa',
        valor: 5000,
        data: new Date('2024-01-01'),
        descricao: 'Aplicação inicial',
        categoriaId: categoria?._id,
        meioPagamento: 'debito_conta',
        usuarioId: testUsuarioId,
        investimentoId,
      });

      const result = await deleteInvestimento({ investimentoId, usuarioId: testUsuarioId });

      expect(result.success).toBe(true);

      // Verificar se investimento foi deletado
      const inv = await InvestimentoModel.findById(investimentoId);
      expect(inv).toBeNull();

      // Verificar se transações foram deletadas
      const transacoes = await TransacaoModel.find({ investimentoId });
      expect(transacoes).toHaveLength(0);
    });

    test('não encontra investimento de outro usuário', async () => {
      const outroUsuarioId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as UsuarioId;

      await expect(
        deleteInvestimento({ investimentoId, usuarioId: outroUsuarioId })
      ).rejects.toThrow('Investimento não encontrado');
    });
  });

  describe('vincularInvestimentoAMeta', () => {
    let investimentoId: InvestimentoId;
    let metaId: MetaId;

    beforeEach(async () => {
      const investimento = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
      });
      investimentoId = investimento._id as InvestimentoId;

      const meta = await MetaModel.create({
        descricao: 'Meta Teste',
        valorAlvo: 10000,
        dataAlvo: new Date('2025-12-31'),
        dataInicio: new Date('2024-01-01'),
        status: 'em_andamento',
        usuarioId: testUsuarioId,
      });
      metaId = meta._id as MetaId;
    });

    test('vincula investimento a meta', async () => {
      const result = await vincularInvestimentoAMeta({
        investimentoId,
        metaId,
        usuarioId: testUsuarioId,
      });

      expect(result.investimento.metaId?.toString()).toBe(metaId.toString());
      expect(result.meta).toBeDefined();
    });

    test('não encontra meta inexistente', async () => {
      const fakeMetaId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as MetaId;

      await expect(
        vincularInvestimentoAMeta({ investimentoId, metaId: fakeMetaId, usuarioId: testUsuarioId })
      ).rejects.toThrow('Meta não encontrada');
    });

    test('não encontra investimento inexistente', async () => {
      const fakeInvId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as InvestimentoId;

      await expect(
        vincularInvestimentoAMeta({ investimentoId: fakeInvId, metaId, usuarioId: testUsuarioId })
      ).rejects.toThrow('Investimento não encontrado');
    });
  });

  describe('desvincularInvestimentoDeMeta', () => {
    let investimentoId: InvestimentoId;
    let metaId: MetaId;

    beforeEach(async () => {
      const meta = await MetaModel.create({
        descricao: 'Meta Teste',
        valorAlvo: 10000,
        dataAlvo: new Date('2025-12-31'),
        dataInicio: new Date('2024-01-01'),
        status: 'em_andamento',
        usuarioId: testUsuarioId,
      });
      metaId = meta._id as MetaId;

      const investimento = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5000,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
        metaId,
      });
      investimentoId = investimento._id as InvestimentoId;
    });

    test('desvincula investimento de meta', async () => {
      const updated = await desvincularInvestimentoDeMeta({
        investimentoId,
        usuarioId: testUsuarioId,
      });

      expect(updated.metaId).toBeUndefined();
    });

    test('não encontra investimento inexistente', async () => {
      const fakeInvId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as InvestimentoId;

      await expect(
        desvincularInvestimentoDeMeta({ investimentoId: fakeInvId, usuarioId: testUsuarioId })
      ).rejects.toThrow('Investimento não encontrado');
    });
  });

  describe('calcularMetricas', () => {
    let investimentoId: InvestimentoId;

    beforeEach(async () => {
      const investimento = await InvestimentoModel.create({
        descricao: 'CDB Teste',
        tipoInvestimento: 'cdb',
        perfilRisco: 'conservador',
        valorAplicado: 5000,
        valorAtual: 5500,
        dataAplicacao: new Date('2024-01-01'),
        liquidez: 'vencimento',
        status: 'ativo',
        usuarioId: testUsuarioId,
        aportes: [{ valor: 1000, data: new Date('2024-03-01'), fonte: 'manual' }],
        resgates: [
          {
            valorBruto: 500,
            valorLiquido: 480,
            impostoRetido: 20,
            data: new Date('2024-06-01'),
            tipo: 'parcial',
          },
        ],
        rendimentos: [{ valor: 250, data: new Date('2024-05-01'), tipo: 'juros', fonte: 'manual' }],
      });
      investimentoId = investimento._id as InvestimentoId;
    });

    test('calcula métricas do investimento', async () => {
      const metricas = await calcularMetricas(investimentoId, testUsuarioId);

      expect(metricas.valorInvestido).toBe(5000);
      expect(metricas.valorAtual).toBe(5500);
      expect(metricas.rentabilidade).toBeCloseTo(10, 1); // ~10%
      expect(metricas.ganhoPerda).toBe(500);
      expect(metricas.totalAportes).toBe(1000);
      expect(metricas.totalResgates).toBe(500);
      expect(metricas.totalRendimentos).toBe(250);
      expect(metricas.totalIR).toBe(20);
    });

    test('não encontra investimento inexistente', async () => {
      const fakeInvId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099') as InvestimentoId;

      await expect(calcularMetricas(fakeInvId, testUsuarioId)).rejects.toThrow(
        'Investimento não encontrado'
      );
    });
  });
});
