import { Check, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PricingPlan } from '../../lib/constants/pricing';
import { PRICING_PLANS } from '../../lib/constants/pricing';

export function PricingSection() {
  return (
    <section className="py-20 px-4 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Escolha o plano ideal para você
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comece grátis e faça upgrade quando precisar. Cancele a qualquer momento, sem
            compromisso.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {Object.values(PRICING_PLANS).map((plan) => (
            <PricingCard key={plan.id} {...plan} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">
            💳 Aceitamos cartão de crédito, débito e PIX • 🔒 Pagamento 100% seguro
          </p>
          <p className="text-sm text-gray-500">
            Todos os planos incluem 14 dias de garantia. Não gostou? Devolvemos seu dinheiro.
          </p>
        </div>
      </div>
    </section>
  );
}

function PricingCard({ id, name, description, price, period, popular, features }: PricingPlan) {
  return (
    <div
      className={`relative bg-white rounded-2xl border-2 transition-all hover:shadow-xl ${
        popular ? 'border-blue-600 shadow-lg scale-105' : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg">
            <Star className="h-4 w-4 fill-current" />
            Mais Popular
          </div>
        </div>
      )}

      <div className="p-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{name}</h3>
        <p className="text-gray-600 text-sm mb-6">{description}</p>

        <div className="mb-6">
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-bold text-gray-900">{price}</span>
            <span className="text-gray-600">{period}</span>
          </div>
        </div>

        <Link
          to={`/subscribe?plan=${id}`}
          className={`block w-full text-center rounded-lg font-semibold py-3 px-6 transition-all mb-8 ${
            popular
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
              : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
          }`}
        >
          {id === 'free' ? 'Começar Grátis' : 'Assinar Plano'}
        </Link>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-900 mb-4">
            {name === 'Gratuito' ? 'Recursos incluídos:' : 'Tudo incluso:'}
          </p>
          {features.map((feature) => (
            <div key={feature} className="flex items-start gap-3">
              <Check className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700 text-sm">{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
