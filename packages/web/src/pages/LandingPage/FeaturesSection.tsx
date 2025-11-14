import { BarChart3, CreditCard, PiggyBank, Receipt, TrendingUp, Wallet } from 'lucide-react';
import { FeatureCard } from './FeatureCard';

const FEATURES = [
  {
    icon: Receipt,
    title: 'Rastreamento de Transações',
    description: 'Categorize e acompanhe todas as suas despesas de forma simples e organizada',
  },
  {
    icon: PiggyBank,
    title: 'Orçamentos Inteligentes',
    description: 'Defina orçamentos e monitore gastos em tempo real com alertas personalizados',
  },
  {
    icon: TrendingUp,
    title: 'Planejamento de Metas',
    description: 'Economize para o que importa com acompanhamento visual do progresso',
  },
  {
    icon: CreditCard,
    title: 'Gestão de Empréstimos',
    description: 'Controle empréstimos e parcelas com visualização clara de cronogramas',
  },
  {
    icon: Wallet,
    title: 'Agregação de Contas',
    description: 'Centralize todas as suas contas e carteiras em um único lugar',
  },
  {
    icon: BarChart3,
    title: 'Relatórios Perspicazes',
    description: 'Entenda seus padrões de gastos com gráficos e visualizações intuitivas',
  },
] as const;

export function FeaturesSection() {
  return (
    <section className="py-20 px-4 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Funcionalidades que simplificam sua vida financeira
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Tudo que você precisa para ter controle total das suas finanças em um único aplicativo
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
