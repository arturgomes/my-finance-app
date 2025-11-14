import dotenv from 'dotenv';
import { connect, disconnect } from 'mongoose';
import { CategoriaModel } from '../../models/categoria.model';
import { CategoriaTemplateModel } from '../../models/categoria-template.model';
import { CategoriaUsuarioModel } from '../../models/categoria-usuario.model';
import { UsuarioModel } from '../../models/usuario.model';
import { slugify } from '../../utils/slugify';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

async function migrateCategorias() {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB\n');

    console.log('📊 Fase 1: Migrar categorias padrão → templates');
    const categoriasPadrao = await CategoriaModel.find({ padrao: true });
    console.log(`Encontradas ${categoriasPadrao.length} categorias padrão`);

    const templateMap = new Map<string, any>();

    for (const cat of categoriasPadrao) {
      const slug = slugify(cat.nome);

      const existingTemplate = await CategoriaTemplateModel.findOne({ slug });

      if (existingTemplate) {
        templateMap.set(cat.nome, existingTemplate);
        console.log(`  ⊙ Template já existe: ${cat.nome} → ${slug}`);
      } else {
        const template = await CategoriaTemplateModel.create({
          slug,
          nome: cat.nome,
          descricao: cat.descricao,
          versao: 1,
          ativo: true,
        });
        templateMap.set(cat.nome, template);
        console.log(`  ✓ Template criado: ${cat.nome} → ${slug}`);
      }
    }

    console.log(`\n📊 Fase 2: Migrar categorias personalizadas → categoriasUsuario`);
    const categoriasPersonalizadas = await CategoriaModel.find({
      usuarioId: { $exists: true },
    });
    console.log(`Encontradas ${categoriasPersonalizadas.length} categorias personalizadas`);

    for (const cat of categoriasPersonalizadas) {
      const template = templateMap.get(cat.nome);

      const existingCatUsuario = await CategoriaUsuarioModel.findOne({
        usuarioId: cat.usuarioId,
        templateId: template?._id,
      });

      if (existingCatUsuario) {
        console.log(`  ⊙ Categoria usuário já existe: ${cat.nome} (usuarioId: ${cat.usuarioId})`);
      } else {
        await CategoriaUsuarioModel.create({
          usuarioId: cat.usuarioId,
          templateId: template?._id,
          nomeOverride: template ? undefined : cat.nome,
          descricaoOverride: template ? undefined : cat.descricao,
          isDefault: cat.isDefault || false,
          ativo: true,
        });
        console.log(`  ✓ Categoria usuário criada: ${cat.nome} (usuarioId: ${cat.usuarioId})`);
      }
    }

    console.log(`\n📊 Fase 3: Associar templates a usuários existentes`);
    const usuarios = await UsuarioModel.find();
    console.log(`Encontrados ${usuarios.length} usuários`);

    const templates = await CategoriaTemplateModel.find({ ativo: true });

    for (const usuario of usuarios) {
      const hasCategories = await CategoriaUsuarioModel.exists({
        usuarioId: usuario._id,
      });

      if (hasCategories) {
        console.log(`  ⊙ Usuário já possui categorias: ${usuario.email}`);
      } else {
        for (const template of templates) {
          await CategoriaUsuarioModel.create({
            usuarioId: usuario._id,
            templateId: template._id,
            ativo: true,
            isDefault: false,
          });
        }
        console.log(`  ✓ Templates associados ao usuário: ${usuario.email}`);
      }
    }

    console.log('\n📊 Estatísticas finais:');
    const totalTemplates = await CategoriaTemplateModel.countDocuments();
    const totalCategoriasUsuario = await CategoriaUsuarioModel.countDocuments();
    const totalCategoriasAntigas = await CategoriaModel.countDocuments();

    console.log(`  Templates criados: ${totalTemplates}`);
    console.log(`  Categorias de usuário criadas: ${totalCategoriasUsuario}`);
    console.log(`  Categorias antigas (manter por 30 dias): ${totalCategoriasAntigas}`);

    console.log('\n✅ Migração concluída com sucesso!');
    console.log('\n⚠️  IMPORTANTE: Não deletar collection "categorias" por 30 dias (backup)');
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    throw error;
  } finally {
    await disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
  }
}

const isMainModule = import.meta.url === `file://${process.argv[1]}`;

if (isMainModule) {
  migrateCategorias()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { migrateCategorias };
