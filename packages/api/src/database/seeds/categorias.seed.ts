import { CategoriaModel } from '../../models/categoria.model';

interface CategoriasPadrao {
  nome: string;
  descricao: string;
}

const categoriasPadrao: CategoriasPadrao[] = [
  {
    nome: 'Alimentação',
    descricao: 'Compras em padarias, restaurantes, lanchonetes',
  },
  {
    nome: 'Casa/Decoração',
    descricao: 'Itens para o lar, móveis, decoração',
  },
  {
    nome: 'E-commerce',
    descricao: 'Compras em grandes marketplaces online (Amazon, Shopee, AliExpress)',
  },
  {
    nome: 'E-commerce/Supermercado',
    descricao: 'Compras híbridas (ex: grandes redes que vendem online)',
  },
  {
    nome: 'Educação/Serviços',
    descricao: 'Cursos, workshops, mensalidades educacionais',
  },
  {
    nome: 'Encargos/Taxas',
    descricao: 'IOF, Juros de Mora, Multas, Tarifas',
  },
  {
    nome: 'Moradia/Casa',
    descricao: 'Despesas relacionadas à residência (aluguel, condomínio, reparos)',
  },
  {
    nome: 'Não Categorizado',
    descricao: 'Categoria padrão aplicada quando a fonte não fornece a informação',
  },
  {
    nome: 'Pagamento',
    descricao: 'Lançamento de pagamento da própria fatura (crédito)',
  },
  {
    nome: 'Saúde',
    descricao: 'Compras em drogarias e serviços médicos/odontológicos',
  },
  {
    nome: 'Serviços Digitais',
    descricao: 'Assinaturas como Google One, Amazon Prime, streaming, etc',
  },
  {
    nome: 'Serviços/Comunicação',
    descricao: 'Contas de telefone, internet e TV',
  },
  {
    nome: 'Serviços/Diversos',
    descricao: 'Serviços pessoais não especificados (ex: pequenos prestadores)',
  },
  {
    nome: 'Seguros',
    descricao: 'Pagamento de apólices de seguro (vida, carro, etc)',
  },
  {
    nome: 'Supermercado',
    descricao: 'Compras em supermercados e atacados',
  },
  {
    nome: 'Veículos/Combustível',
    descricao: 'Gastos em postos de gasolina ou serviços de carro',
  },
  {
    nome: 'Veículos/Outros',
    descricao: 'Manutenção, peças, ou acessórios veiculares',
  },
  {
    nome: 'Vestuário/Beleza',
    descricao: 'Lojas de roupas, cosméticos e perfumarias',
  },
  {
    nome: 'Empréstimos',
    descricao: 'Pagamentos de parcelas de empréstimos',
  },
  {
    nome: 'Contas a Pagar',
    descricao: 'Boletos e contas recorrentes (água, luz, internet, etc.)',
  },
  {
    nome: 'Investimentos',
    descricao: 'Aplicações financeiras (CDB, Tesouro Direto, LCI/LCA, Fundos, etc.)',
  },
  {
    nome: 'Rendimentos de Investimento',
    descricao: 'Rendimentos, resgates e ganhos de investimentos',
  },
];

export const seedCategorias = async (): Promise<number> => {
  let insertedCount = 0;

  for (const categoria of categoriasPadrao) {
    const exists = await CategoriaModel.findOne({
      nome: categoria.nome,
      padrao: true,
    });

    if (!exists) {
      await CategoriaModel.create({
        ...categoria,
        padrao: true,
      });
      insertedCount++;
    }
  }

  const totalCount = await CategoriaModel.countDocuments({ padrao: true });

  if (insertedCount > 0) {
    console.log(`✓ ${insertedCount} new categories inserted`);
  }

  return totalCount;
};
