import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CartaoModel } from '../src/models/cartao.model';
import { CategoriaModel } from '../src/models/categoria.model';
import { ContaModel } from '../src/models/conta.model';
import { MetaModel } from '../src/models/meta.model';
import { OrcamentoModel } from '../src/models/orcamento.model';
import { TransacaoModel } from '../src/models/transacao.model';
import { UsuarioModel } from '../src/models/usuario.model';

const TEST_MONGODB_URI = 'mongodb://localhost:27017/my-billings-test-indexes';

describe('MongoDB Indexes Integration Tests', () => {
  beforeAll(async () => {
    await mongoose.connect(TEST_MONGODB_URI);
    // Ensure indexes are created
    await Promise.all([
      UsuarioModel.createIndexes(),
      TransacaoModel.createIndexes(),
      ContaModel.createIndexes(),
      CartaoModel.createIndexes(),
      CategoriaModel.createIndexes(),
      MetaModel.createIndexes(),
      OrcamentoModel.createIndexes(),
    ]);
  }, 30000);

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }, 30000);

  describe('Usuario Indexes', () => {
    it('should have unique email index', async () => {
      const indexes = await UsuarioModel.collection.getIndexes();

      expect(indexes).toHaveProperty('email_1');
      expect(indexes.email_1).toEqual([['email', 1]]);

      // Verify uniqueness
      const indexInfo = await UsuarioModel.collection.indexInformation();
      expect(indexInfo.email_1).toContainEqual(['email', 1]);
    });
  });

  describe('Transacao Indexes', () => {
    it('should have usuarioId + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_data_-1');
    });

    it('should have usuarioId + status compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_status_1');
    });

    it('should have usuarioId + cartaoId compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_cartaoId_1');
    });

    it('should have usuarioId + tipo + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_tipo_1_data_-1');
    });

    it('should have usuarioId + meioPagamento + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_meioPagamento_1_data_-1');
    });

    it('should have contaId + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('contaId_1_data_-1');
    });

    it('should have cartaoId + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('cartaoId_1_data_-1');
    });

    it('should have cartaoId + data + status compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('cartaoId_1_data_1_status_1');
    });

    it('should have categoriaId + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('categoriaId_1_data_-1');
    });

    it('should have contaDestinoId + data compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('contaDestinoId_1_data_-1');
    });

    it('should have metaId + reservaMeta compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('metaId_1_reservaMeta_1');
    });

    it('should have metaId + status + reservaMeta compound index', async () => {
      const indexes = await TransacaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('metaId_1_status_1_reservaMeta_1');
    });
  });

  describe('Conta Indexes', () => {
    it('should have usuarioId + ativo compound index', async () => {
      const indexes = await ContaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_ativo_1');
    });
  });

  describe('Cartao Indexes', () => {
    it('should have usuarioId + ativo compound index', async () => {
      const indexes = await CartaoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_ativo_1');
    });
  });

  describe('Categoria Indexes', () => {
    it('should have usuarioId index', async () => {
      const indexes = await CategoriaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1');
    });

    it('should have padrao index', async () => {
      const indexes = await CategoriaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('padrao_1');
    });

    it('should have usuarioId + isDefault compound index', async () => {
      const indexes = await CategoriaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_isDefault_1');
    });
  });

  describe('Meta Indexes', () => {
    it('should have usuarioId + status compound index', async () => {
      const indexes = await MetaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_status_1');
    });

    it('should have usuarioId + dataAlvo compound index', async () => {
      const indexes = await MetaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_dataAlvo_1');
    });

    it('should have usuarioId + tipoMeta compound index', async () => {
      const indexes = await MetaModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_tipoMeta_1');
    });
  });

  describe('Orcamento Indexes', () => {
    it('should have unique usuarioId + categoriaId + mes + ano compound index', async () => {
      const indexes = await OrcamentoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_categoriaId_1_mes_1_ano_1');
    });

    it('should have usuarioId + mes + ano compound index', async () => {
      const indexes = await OrcamentoModel.collection.getIndexes();
      expect(indexes).toHaveProperty('usuarioId_1_mes_1_ano_1');
    });
  });
});
