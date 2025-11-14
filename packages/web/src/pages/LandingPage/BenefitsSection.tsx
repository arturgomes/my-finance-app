import { Check, Shield, Smartphone, Zap } from 'lucide-react';

const BENEFITS = [
  {
    icon: Zap,
    title: 'Simples e Rápido',
    description:
      'Interface intuitiva que você aprende a usar em minutos. Sem complicação, sem curva de aprendizado.',
    color: 'bg-yellow-100 text-yellow-600',
  },
  {
    icon: Shield,
    title: '100% Seguro',
    description:
      'Seus dados financeiros protegidos com criptografia de nível bancário. Privacidade em primeiro lugar.',
    color: 'bg-green-100 text-green-600',
  },
  {
    icon: Smartphone,
    title: 'Sempre Disponível',
    description:
      'Acesse de qualquer dispositivo: computador, tablet ou celular. Seus dados sincronizados em tempo real.',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Check,
    title: 'Controle Total',
    description:
      'Visualize tudo em um só lugar. Decisões financeiras mais inteligentes com dados claros e atualizados.',
    color: 'bg-purple-100 text-purple-600',
  },
] as const;

export function BenefitsSection() {
  return (
    <section className="py-20 px-4 lg:py-24 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Por que escolher o My Billings?</h2>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Mais que um gerenciador financeiro, é o seu parceiro para conquistar liberdade
            financeira
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {BENEFITS.map((benefit) => (
            <BenefitCard key={benefit.title} {...benefit} />
          ))}
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 lg:p-12">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-2xl lg:text-3xl font-bold mb-6">
              Junte-se a milhares de pessoas que já organizam suas finanças
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <StatCard number="10k+" label="Usuários Ativos" />
              <StatCard number="R$ 50M+" label="Gerenciados" />
              <StatCard number="4.8★" label="Avaliação Média" />
            </div>
            <p className="text-blue-100 text-lg mb-8">
              "Depois que comecei a usar o My Billings, consegui economizar 30% do meu salário todo
              mês. A clareza das informações me ajudou a identificar gastos desnecessários."
            </p>
            <p className="text-blue-200 font-semibold">— Maria Silva, Usuária desde 2024</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function BenefitCard({
  icon: Icon,
  title,
  description,
  color,
}: {
  icon: typeof Zap;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <div className="text-center">
      <div className={`inline-flex p-4 rounded-full ${color} mb-4`}>
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-blue-100">{description}</p>
    </div>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-4xl lg:text-5xl font-bold mb-2">{number}</div>
      <div className="text-blue-200">{label}</div>
    </div>
  );
}
