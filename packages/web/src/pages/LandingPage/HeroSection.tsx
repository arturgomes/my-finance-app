import { ArrowRight, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../lib/constants/routes';

export function HeroSection() {
  return (
    <section
      aria-label="Hero section"
      className="overflow-hidden relative px-4 py-20 bg-gradient-to-br from-blue-50 via-blue-100 to-orange-100 lg:py-32"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute left-10 top-20 w-72 h-72 bg-blue-300 rounded-full blur-3xl" />
        <div className="absolute right-10 bottom-20 w-96 h-96 bg-orange-300 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        <div className="inline-block px-4 py-2 mb-4 text-sm font-semibold text-white bg-blue-600 rounded-full">
          ✨ Gratuito para começar • Sem cartão de crédito
        </div>

        <h1 className="mb-6 text-5xl font-bold leading-tight text-gray-900 lg:text-7xl">
          Controle suas finanças
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-600">
            de forma simples
          </span>
        </h1>

        <p className="mx-auto mb-10 max-w-3xl text-xl leading-relaxed text-gray-700 lg:text-2xl">
          Pare de usar planilhas complicadas. Gerencie suas despesas, orçamentos e metas financeiras
          em um só lugar.{' '}
          <span className="font-semibold text-blue-700">Simples, intuitivo e poderoso.</span>
        </p>

        <div className="flex flex-col gap-4 justify-center mb-12 sm:flex-row">
          <Link
            to={ROUTES.AUTH.REGISTER}
            className="inline-flex gap-2 justify-center items-center px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-lg shadow-xl transition-all hover:bg-blue-700 hover:shadow-2xl hover:scale-105"
          >
            Começar Gratuitamente
            <ArrowRight className="w-5 h-5" />
          </Link>
          <button
            type="button"
            className="inline-flex gap-2 justify-center items-center px-8 py-4 text-lg font-semibold text-gray-900 bg-white rounded-lg border border-gray-200 shadow-lg transition-all hover:bg-gray-50"
          >
            <PlayCircle className="w-5 h-5" />
            Ver como funciona
          </button>
        </div>

        <div className="flex flex-wrap gap-6 justify-center items-center text-sm text-gray-600">
          <div className="flex gap-2 items-center">
            <span className="text-xl text-green-600">✓</span>
            <span>Configuração em 2 minutos</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-xl text-green-600">✓</span>
            <span>100% seguro e privado</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-xl text-green-600">✓</span>
            <span>Suporte em português</span>
          </div>
        </div>
      </div>
    </section>
  );
}
