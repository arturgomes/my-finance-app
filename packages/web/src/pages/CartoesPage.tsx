import type { CartaoConsumo } from '@my-billings/shared';
import { Button, PageHeader, Sheet } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import {
  CartaoForm,
  CartaoList,
  CartaoListMensal,
  CartaoTransactionDetails,
  MonthTabs,
  useConsumoMensal,
} from '../modules/cartoes';
import { useCreateCartao } from '../modules/cartoes/hooks/useCartoes';
import { AppLayout } from '../shared/components/layout';
import { getCurrentMonth } from '../utils/date';

export function CartoesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedCartao, setSelectedCartao] = useState<CartaoConsumo | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'monthly'>('monthly');

  const currentNav = useCurrentNavigation();
  const createMutation = useCreateCartao();
  const toast = useToast();

  const selectedMonth = searchParams.get('mes') || getCurrentMonth();

  const { data: consumoData, isLoading } = useConsumoMensal({
    mes: selectedMonth,
    includeTransacoes: true,
    enabled: viewMode === 'monthly',
  });

  const handleLimitReached = (message: string) => {
    toast.warning({
      title: 'Limite atingido',
      description: message,
    });
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  const handleMonthChange = (month: string) => {
    setSearchParams({ mes: month });
  };

  const handleCartaoClick = (cartaoId: string) => {
    const cartao = consumoData?.cartoes.find((c) => c._id === cartaoId);
    if (cartao) {
      setSelectedCartao(cartao);
    }
  };

  const handleCloseTransactionDetails = () => {
    setSelectedCartao(null);
  };

  return (
    <AppLayout>
      <Sheet.Root open={isSheetOpen} onOpenChange={({ open }) => setIsSheetOpen(open)}>
        <Sheet.Portal>
          <Sheet.Overlay />
          <Sheet.Content side="right" className="w-[400px] sm:w-[540px]">
            <Sheet.Close />
            <Sheet.Header>
              <Sheet.Title>Novo Cartão</Sheet.Title>
              <Sheet.Description>Cadastre um novo cartão</Sheet.Description>
            </Sheet.Header>

            <Sheet.Body>
              <CartaoForm formId="create-cartao-form" onSuccess={handleCloseSheet} hideButtons />
            </Sheet.Body>

            <Sheet.Footer>
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseSheet}
                disabled={createMutation.isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" form="create-cartao-form" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Criando...' : 'Criar Cartão'}
              </Button>
            </Sheet.Footer>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>

      <div className="space-y-6">
        <PageHeader>
          <PageHeader.Breadcrumbs>
            <Breadcrumbs />
          </PageHeader.Breadcrumbs>

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Cartões'}</PageHeader.Title>
            <PageHeader.Action>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  Lista
                </Button>
                <Button
                  variant={viewMode === 'monthly' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('monthly')}
                >
                  Mensal
                </Button>
                <LimitGuardedButton
                  resource="creditCards"
                  onClick={() => setIsSheetOpen(true)}
                  onLimitReached={handleLimitReached}
                >
                  <Plus className="mr-2 w-4 h-4" />
                  Novo Cartão
                </LimitGuardedButton>
              </div>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        {viewMode === 'list' ? (
          <CartaoList />
        ) : (
          <MonthTabs selectedMonth={selectedMonth} onMonthChange={handleMonthChange}>
            <CartaoListMensal
              cartoes={consumoData?.cartoes ?? []}
              isLoading={isLoading}
              onCartaoClick={handleCartaoClick}
            />
          </MonthTabs>
        )}
      </div>

      <CartaoTransactionDetails
        cartao={selectedCartao}
        isOpen={!!selectedCartao}
        onClose={handleCloseTransactionDetails}
      />
    </AppLayout>
  );
}
