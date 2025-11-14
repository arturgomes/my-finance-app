import { PageHeader } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import { ContaForm, ContaList } from '../modules/contas';
import { AppLayout } from '../shared/components/layout';
import { Sheet } from '../shared/components/layout/Sheet';

export function ContasPage() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const currentNav = useCurrentNavigation();
  const toast = useToast();

  const handleLimitReached = (message: string) => {
    toast.warning({
      title: 'Limite atingido',
      description: message,
    });
  };

  return (
    <AppLayout>
      <Sheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} title="Nova Conta">
        <ContaForm onSuccess={() => setIsSheetOpen(false)} onCancel={() => setIsSheetOpen(false)} />
      </Sheet>

      <div className="space-y-6">
        <PageHeader>
          <PageHeader.Breadcrumbs>
            <Breadcrumbs />
          </PageHeader.Breadcrumbs>

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Contas'}</PageHeader.Title>
            <PageHeader.Action>
              <LimitGuardedButton
                resource="accounts"
                onClick={() => setIsSheetOpen(true)}
                onLimitReached={handleLimitReached}
              >
                <Plus className="w-4 h-4 mr-2" />
                Nova Conta
              </LimitGuardedButton>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        <ContaList />
      </div>
    </AppLayout>
  );
}
