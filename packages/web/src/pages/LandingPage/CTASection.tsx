import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../lib/constants/routes';

const QUICK_WINS = [
  'Cadastro gratuito em menos de 2 minutos',
  'Não precisa cartão de crédito',
  'Comece a organizar suas finanças hoje mesmo',
  'Suporte em português sempre disponível',
] as const;

export function CTASection() {
  return (
    <section className="overflow-hidden relative px-4 py-20 text-white bg-gradient-to-br from-gray-900 to-gray-800 lg:py-32">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
        <div className="absolute right-0 bottom-0 w-96 h-96 bg-orange-500 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <h2 className="mb-6 text-4xl font-bold lg:text-5xl">
          Pronto para transformar sua vida financeira?
        </h2>
        <p className="mx-auto mb-8 max-w-2xl text-xl text-gray-300">
          Pare de se preocupar com dinheiro e comece a construir o futuro que você merece. É
          gratuito para começar!
        </p>

        <div className="flex flex-col gap-4 justify-center mb-12 sm:flex-row">
          <Link
            to={ROUTES.AUTH.REGISTER}
            className="inline-flex gap-2 justify-center items-center px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-lg shadow-xl transition-all hover:bg-blue-700 hover:shadow-2xl hover:scale-105"
          >
            Começar Gratuitamente
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to={ROUTES.AUTH.LOGIN}
            className="inline-flex gap-2 justify-center items-center px-8 py-4 text-lg font-semibold text-white rounded-lg border transition-all bg-white/10 hover:bg-white/20 border-white/20"
          >
            Já tenho conta
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 mx-auto max-w-2xl md:grid-cols-2">
          {QUICK_WINS.map((win) => (
            <div key={win} className="flex gap-3 items-start text-left">
              <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
              <span className="text-gray-300">{win}</span>
            </div>
          ))}
        </div>

        <div className="pt-8 mt-12 border-t border-gray-700">
          <p className="text-sm text-gray-400">
            🔒 Seus dados estão seguros. Não compartilhamos suas informações com terceiros.
          </p>
        </div>
      </div>
    </section>
  );
}
