import type { Boleto, StatusBoleto, TipoBoleto } from '@my-billings/shared/types/boleto.types';
import { Button, PageHeader } from '@my-billings/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Breadcrumbs, LimitGuardedButton } from '../components/navigation';
import { useCurrentNavigation } from '../core/navigation';
import { useToast } from '../hooks/useToast';
import { BoletoCard } from '../modules/boletos/components/BoletoCard';
import { BoletoForm } from '../modules/boletos/components/BoletoForm';
import { MarcarPagoDialog } from '../modules/boletos/components/MarcarPagoDialog';
import { PagarBoletoDialog } from '../modules/boletos/components/PagarBoletoDialog';
import { useBoletos } from '../modules/boletos/hooks/useBoletos';
import { AppLayout } from '../shared/components/layout';
import { Sheet } from '../shared/components/layout/Sheet';
import { Select } from '../shared/components/ui/Select';

export function BoletosPage() {
  const [statusFilter, setStatusFilter] = useState<StatusBoleto | ''>('');
  const [tipoFilter, setTipoFilter] = useState<TipoBoleto | ''>('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [pagarDialogOpen, setPagarDialogOpen] = useState(false);
  const [marcarPagoDialogOpen, setMarcarPagoDialogOpen] = useState(false);
  const [selectedBoleto, setSelectedBoleto] = useState<Boleto | null>(null);
  const currentNav = useCurrentNavigation();
  const toast = useToast();

  const filters = {
    ...(statusFilter && { status: statusFilter }),
    ...(tipoFilter && { tipo: tipoFilter }),
  };

  const { data, isLoading, error } = useBoletos(filters);

  const boletos = data?.data || [];

  const handlePagar = (boleto: Boleto) => {
    setSelectedBoleto(boleto);
    setPagarDialogOpen(true);
  };

  const handleMarcarPago = (boleto: Boleto) => {
    setSelectedBoleto(boleto);
    setMarcarPagoDialogOpen(true);
  };

  const handleLimitReached = (message: string) => {
    toast.warning({
      title: 'Limite atingido',
      description: message,
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader>
          <PageHeader.Breadcrumbs>
            <Breadcrumbs />
          </PageHeader.Breadcrumbs>

          <PageHeader.Content>
            <PageHeader.Title>{currentNav?.label || 'Boletos'}</PageHeader.Title>
            <PageHeader.Action>
              <LimitGuardedButton
                resource="boletos"
                onClick={() => setCreateDialogOpen(true)}
                onLimitReached={handleLimitReached}
              >
                <Plus className="mr-2 w-4 h-4" />
                Novo Boleto
              </LimitGuardedButton>
            </PageHeader.Action>
          </PageHeader.Content>
        </PageHeader>

        <div className="flex gap-4">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusBoleto | '')}
          >
            <option value="">Todos</option>
            <option value="pendente">Pendente</option>
            <option value="pago">Pago</option>
            <option value="vencido">Vencido</option>
            <option value="cancelado">Cancelado</option>
          </Select>

          <Select
            label="Tipo"
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value as TipoBoleto | '')}
          >
            <option value="">Todos</option>
            <option value="agua">Água</option>
            <option value="luz">Luz</option>
            <option value="gas">Gás</option>
            <option value="internet">Internet</option>
            <option value="telefone">Telefone</option>
            <option value="condominio">Condomínio</option>
            <option value="iptu">IPTU</option>
            <option value="aluguel">Aluguel</option>
            <option value="outros">Outros</option>
          </Select>
        </div>

        {isLoading && <p className="text-gray-600">Carregando boletos...</p>}

        {error && (
          <div className="p-4 bg-red-50 rounded-md border border-red-200">
            <p className="font-medium text-red-800">Erro ao carregar boletos</p>
            <p className="text-sm text-red-600">
              {error instanceof Error ? error.message : 'Tente novamente.'}
            </p>
          </div>
        )}

        {!isLoading && !error && boletos.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-lg text-gray-500">Nenhum boleto encontrado</p>
            <Button onClick={() => setCreateDialogOpen(true)} variant="outline" className="mt-4">
              Criar primeiro boleto
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {boletos.map((boleto) => (
            <BoletoCard
              key={boleto._id}
              boleto={boleto}
              onPagar={() => handlePagar(boleto)}
              onMarcarPago={() => handleMarcarPago(boleto)}
            />
          ))}
        </div>
      </div>

      <Sheet
        isOpen={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        title="Novo Boleto"
      >
        <BoletoForm
          onSuccess={() => setCreateDialogOpen(false)}
          onCancel={() => setCreateDialogOpen(false)}
        />
      </Sheet>

      <PagarBoletoDialog
        boleto={selectedBoleto}
        open={pagarDialogOpen}
        onClose={() => {
          setPagarDialogOpen(false);
          setSelectedBoleto(null);
        }}
      />

      <MarcarPagoDialog
        boleto={selectedBoleto}
        open={marcarPagoDialogOpen}
        onClose={() => {
          setMarcarPagoDialogOpen(false);
          setSelectedBoleto(null);
        }}
      />
    </AppLayout>
  );
}
