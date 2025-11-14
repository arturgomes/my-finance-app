import { Card, PageHeader } from '@my-billings/ui';
import { useEffect, useState } from 'react';
import { Breadcrumbs } from '../components/navigation';
import { useAuth } from '../core/auth/useAuth';
import { useCurrentNavigation } from '../core/navigation';
import { CategoryDistributionWidget } from '../modules/dashboard/components/CategoryDistributionWidget';
import { InsightsPanel } from '../modules/dashboard/components/InsightsPanel';
import { NetWorthTrendWidget } from '../modules/dashboard/components/NetWorthTrendWidget';
import { SpendingTrendsWidget } from '../modules/dashboard/components/SpendingTrendsWidget';
import { VencimentosProximosWidget } from '../modules/dashboard/components/VencimentosProximosWidget';
import { AppLayout } from '../shared/components/layout';

type SaldoConsolidado = {
  totalContas: number;
  totalCartoes: number;
  totalEmprestimos: number;
  patrimonioLiquido: number;
};

type ResumoMensal = {
  receitas: number;
  despesas: number;
  saldo: number;
  variacao: number;
  percentualVariacao: number;
};

type GastoCategoria = {
  categoriaId: string;
  categoriaNome: string;
  total: number;
  percentual: number;
};

type Alerta = {
  tipo: 'limite_cartao' | 'parcela_atrasada';
  severidade: 'baixa' | 'media' | 'alta' | 'critica';
  mensagem: string;
};

type DashboardData = {
  saldo: SaldoConsolidado;
  resumo: ResumoMensal;
  gastosPorCategoria: GastoCategoria[];
  alertas: Alerta[];
};

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

async function fetchDashboard(token: string): Promise<DashboardData> {
  const response = await fetch('http://localhost:3333/dashboard', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Erro ao carregar dados do dashboard');
  }

  const result = await response.json();
  return result.data;
}

export function DashboardPage() {
  const { token, isAuthenticated } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentNav = useCurrentNavigation();

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setError('Usuário não autenticado');
      setLoading(false);
      return;
    }

    fetchDashboard(token)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Erro desconhecido'))
      .finally(() => setLoading(false));
  }, [isAuthenticated, token]);

  const header = (
    <PageHeader>
      <PageHeader.Breadcrumbs>
        <Breadcrumbs />
      </PageHeader.Breadcrumbs>

      <PageHeader.Content>
        <PageHeader.Title>{currentNav?.label || 'Dashboard'}</PageHeader.Title>
      </PageHeader.Content>
    </PageHeader>
  );

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          {header}
          <p className="text-gray-600">Carregando...</p>
        </div>
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout>
        <div className="space-y-6">
          {header}
          <Card.Root>
            <Card.Content>
              <p className="text-red-600">Erro: {error || 'Dados não disponíveis'}</p>
            </Card.Content>
          </Card.Root>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {header}
        <AlertasWidget alertas={data.alertas} />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SaldoCard label="Total em Contas" valor={data.saldo.totalContas} tipo="positivo" />
          <SaldoCard label="Dívida Cartões" valor={data.saldo.totalCartoes} tipo="negativo" />
          <SaldoCard
            label="Dívida Empréstimos"
            valor={data.saldo.totalEmprestimos}
            tipo="negativo"
          />
          <SaldoCard
            label="Patrimônio Líquido"
            valor={data.saldo.patrimonioLiquido}
            tipo={data.saldo.patrimonioLiquido >= 0 ? 'positivo' : 'negativo'}
          />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ResumoMensalWidget resumo={data.resumo} />
          <VencimentosProximosWidget />
        </div>

        {/* Analytics Widgets */}
        <SpendingTrendsWidget />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CategoryDistributionWidget />
          <GastosCategoriasWidget gastos={data.gastosPorCategoria} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <NetWorthTrendWidget />
          <InsightsPanel />
        </div>
      </div>
    </AppLayout>
  );
}

function SaldoCard({
  label,
  valor,
  tipo,
}: {
  label: string;
  valor: number;
  tipo: 'positivo' | 'negativo';
}) {
  const colorClass = tipo === 'positivo' ? 'text-green-600' : 'text-red-600';

  return (
    <Card.Root>
      <Card.Header>
        <Card.Title className="text-sm font-medium text-gray-600">{label}</Card.Title>
      </Card.Header>
      <Card.Content>
        <p className={`text-2xl font-bold ${colorClass}`}>{formatCurrency(valor)}</p>
      </Card.Content>
    </Card.Root>
  );
}

function AlertasWidget({ alertas }: { alertas: Alerta[] }) {
  if (alertas.length === 0) {
    return null;
  }

  const getSeveridadeColor = (severidade: string) => {
    switch (severidade) {
      case 'critica':
        return 'bg-red-100 border-red-500 text-red-800';
      case 'alta':
        return 'bg-orange-100 border-orange-500 text-orange-800';
      case 'media':
        return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      default:
        return 'bg-blue-100 border-blue-500 text-blue-800';
    }
  };

  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>Alertas</Card.Title>
        <Card.Description>
          {alertas.length} {alertas.length === 1 ? 'alerta ativo' : 'alertas ativos'}
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <div className="space-y-2">
          {alertas.map((alerta) => (
            <div
              key={`${alerta.tipo}-${alerta.mensagem}`}
              className={`p-3 border-l-4 rounded ${getSeveridadeColor(alerta.severidade)}`}
            >
              <p className="text-sm font-medium">{alerta.mensagem}</p>
            </div>
          ))}
        </div>
      </Card.Content>
    </Card.Root>
  );
}

function ResumoMensalWidget({ resumo }: { resumo: ResumoMensal }) {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>Resumo Mensal</Card.Title>
        <Card.Description>Receitas e despesas do mês atual</Card.Description>
      </Card.Header>
      <Card.Content>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Receitas</span>
            <span className="text-lg font-semibold text-green-600">
              {formatCurrency(resumo.receitas)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Despesas</span>
            <span className="text-lg font-semibold text-red-600">
              {formatCurrency(resumo.despesas)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-sm font-medium text-gray-900">Saldo</span>
            <span
              className={`text-xl font-bold ${resumo.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}
            >
              {formatCurrency(resumo.saldo)}
            </span>
          </div>
          {resumo.percentualVariacao !== 0 && (
            <div className="text-sm text-gray-600">
              Variação: {resumo.percentualVariacao > 0 ? '+' : ''}
              {resumo.percentualVariacao.toFixed(2)}% em relação ao mês anterior
            </div>
          )}
        </div>
      </Card.Content>
    </Card.Root>
  );
}

function GastosCategoriasWidget({ gastos }: { gastos: GastoCategoria[] }) {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>Gastos por Categoria</Card.Title>
        <Card.Description>Top 5 categorias do mês</Card.Description>
      </Card.Header>
      <Card.Content>
        {gastos.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum gasto registrado</p>
        ) : (
          <div className="space-y-4">
            {gastos.map((gasto) => (
              <div key={gasto.categoriaId}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-900">{gasto.categoriaNome}</span>
                  <span className="text-sm text-gray-600">
                    {formatCurrency(gasto.total)} ({gasto.percentual.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-blue-600 rounded-full"
                    style={{ width: `${Math.min(gasto.percentual, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card.Content>
    </Card.Root>
  );
}
