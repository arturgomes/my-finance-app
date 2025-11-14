import { Accordion } from '@my-billings/ui';
import { ChevronDown } from 'lucide-react';

type FAQItem = {
  value: string;
  question: string;
  answer: string;
  details: string[];
};

const FAQ_ITEMS: FAQItem[] = [
  {
    value: 'transacoes',
    question: '🧾 Como funciona o Rastreamento de Transações?',
    answer:
      'O My Billings permite que você registre todas as suas movimentações financeiras de forma simples e organizada.',
    details: [
      '✓ Categorização automática e manual de transações',
      '✓ Registro de receitas e despesas com data, valor e descrição',
      '✓ Anexo de comprovantes e notas fiscais',
      '✓ Histórico completo com busca avançada por período, categoria ou valor',
      '✓ Identificação de gastos recorrentes (Netflix, academia, aluguel)',
      '✓ Sincronização em tempo real entre dispositivos',
    ],
  },
  {
    value: 'orcamentos',
    question: '🎯 O que são Orçamentos Inteligentes?',
    answer:
      'Crie limites de gastos por categoria e acompanhe seu progresso em tempo real com alertas personalizados.',
    details: [
      '✓ Defina orçamentos mensais por categoria (alimentação, transporte, lazer)',
      '✓ Visualização em tempo real do quanto já gastou vs. limite estabelecido',
      '✓ Alertas automáticos quando atingir 75%, 90% e 100% do orçamento',
      '✓ Comparação automática com meses anteriores',
      '✓ Sugestões inteligentes baseadas no seu histórico de gastos',
      '✓ Orçamentos compartilhados para casais e famílias',
    ],
  },
  {
    value: 'metas',
    question: '📈 Como o Planejamento de Metas pode me ajudar?',
    answer:
      'Defina objetivos financeiros e acompanhe seu progresso com visualizações claras e motivadoras.',
    details: [
      '✓ Crie metas de curto (3 meses), médio (1 ano) e longo prazo (5+ anos)',
      '✓ Calcule automaticamente quanto economizar por mês para atingir sua meta',
      '✓ Acompanhe progresso com barras visuais e percentuais',
      '✓ Defina metas para viagens, compras, emergências ou aposentadoria',
      '✓ Receba sugestões de ajustes quando estiver fora do ritmo',
      '✓ Celebre conquistas com marcos e notificações de progresso',
    ],
  },
  {
    value: 'emprestimos',
    question: '💳 Como gerenciar Empréstimos e Financiamentos?',
    answer: 'Controle todos os seus empréstimos, financiamentos e parcelamentos em um único lugar.',
    details: [
      '✓ Registre empréstimos pessoais, financiamentos e cartões parcelados',
      '✓ Visualize cronograma completo de parcelas a vencer',
      '✓ Acompanhe saldo devedor atualizado automaticamente',
      '✓ Calcule juros e taxas aplicadas em cada parcela',
      '✓ Notificações automáticas de vencimento de parcelas',
      '✓ Simule quitação antecipada e veja quanto economiza em juros',
    ],
  },
  {
    value: 'contas',
    question: '🏦 O que é Agregação de Contas?',
    answer:
      'Centralize todas as suas contas bancárias, carteiras digitais e investimentos em uma única visão.',
    details: [
      '✓ Adicione múltiplas contas bancárias e carteiras digitais',
      '✓ Visão consolidada do seu patrimônio total',
      '✓ Transferências entre contas com registro automático',
      '✓ Acompanhe saldos individuais e totais em tempo real',
      '✓ Organize contas por tipo: corrente, poupança, investimentos',
      '✓ Visualize evolução patrimonial ao longo do tempo',
    ],
  },
  {
    value: 'relatorios',
    question: '📊 Que tipo de Relatórios e Insights posso ter?',
    answer:
      'Tenha acesso a relatórios detalhados e insights valiosos sobre seus hábitos financeiros.',
    details: [
      '✓ Gráficos de evolução de receitas vs. despesas ao longo do tempo',
      '✓ Análise de gastos por categoria com percentuais e comparações',
      '✓ Identificação automática de padrões de consumo',
      '✓ Relatórios mensais, trimestrais e anuais exportáveis',
      '✓ Dashboard personalizado com métricas mais relevantes para você',
      '✓ Alertas inteligentes sobre gastos incomuns ou oportunidades de economia',
    ],
  },
];

export function FAQSection() {
  return (
    <section className="py-20 px-4 lg:py-24 bg-gradient-to-b from-white to-blue-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Perguntas Frequentes sobre as Funcionalidades
          </h2>
          <p className="text-lg text-gray-600">
            Tudo o que você precisa saber sobre como o My Billings pode transformar sua vida
            financeira
          </p>
        </div>
        <Accordion collapsible className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <Accordion.Item key={item.value} value={item.value}>
              <Accordion.Trigger
                icon={
                  <ChevronDown className="h-5 w-5 text-blue-600 transition-transform group-data-[state=open]:rotate-180" />
                }
              >
                {item.question}
              </Accordion.Trigger>
              <Accordion.Content>
                <p className="text-gray-700 mb-4 leading-relaxed">{item.answer}</p>
                <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                  {item.details.map((detail) => (
                    <p key={detail} className="text-gray-800 text-sm leading-relaxed">
                      {detail}
                    </p>
                  ))}
                </div>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
