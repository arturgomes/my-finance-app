import { PageHeader } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import { EmprestimoForm, EmprestimoList } from '../modules/emprestimos';
import { AppLayout } from '../shared/components/layout';
import { Sheet } from '../shared/components/layout/Sheet';

export function EmprestimosPage() {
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
      <Sheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} title="Novo Empréstimo">
        <EmprestimoForm
          onSuccess={() => setIsSheetOpen(false)}
          onCancel={() => setIsSheetOpen(false)}
        />
      </Sheet>

      <div className="space-y-6">
        <PageHeader>
          <PageHeader.Breadcrumbs>
            <Breadcrumbs />
          </PageHeader.Breadcrumbs>

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Empréstimos'}</PageHeader.Title>
            <PageHeader.Action>
              <LimitGuardedButton
                resource="loans"
                onClick={() => setIsSheetOpen(true)}
                onLimitReached={handleLimitReached}
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Empréstimo
              </LimitGuardedButton>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        <EmprestimoList />
      </div>
    </AppLayout>
  );
}
