import type { Boleto } from '@my-billings/shared/types/boleto.types';
import { Button, Sheet } from '@my-billings/ui';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useId, useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Input } from '@/shared/components/ui/Input';
import { useMarcarBoletoComoPago } from '../hooks/useBoletos';

type MarcarPagoDialogProps = {
  boleto: Boleto | null;
  open: boolean;
  onClose: () => void;
};

const formatDate = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, "dd 'de' MMMM 'de' yyyy", { locale: pt });
};

export const MarcarPagoDialog = ({ boleto, open, onClose }: MarcarPagoDialogProps) => {
  const checkboxId = useId();
  const marcarPago = useMarcarBoletoComoPago();
  const toast = useToast();
  const [usarDataVencimento, setUsarDataVencimento] = useState(true);
  const [dataCustom, setDataCustom] = useState('');

  const handleOpenChange = (details: { open: boolean }) => {
    if (!details.open) {
      onClose();
    }
  };

  if (!boleto) {
    return null;
  }

  const handleMarcar = async () => {
    try {
      await marcarPago.mutateAsync({
        id: boleto._id,
        data: {
          dataPagamento: usarDataVencimento ? undefined : dataCustom,
        },
      });
      toast.success({
        title: 'Boleto marcado como pago',
        description: 'Nenhuma transação foi criada.',
      });
      onClose();
      setUsarDataVencimento(true);
      setDataCustom('');
    } catch (error) {
      toast.error({
        title: 'Erro ao marcar boleto',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      });
    }
  };

  return (
    <Sheet.Root open={open} onOpenChange={handleOpenChange}>
      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content side="right" className="w-[400px] sm:w-[540px]">
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>Marcar como Pago</Sheet.Title>
            <Sheet.Description>
              O boleto será marcado como pago SEM criar transação
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body className="space-y-4">
            <div>
              <span className="text-sm font-medium text-gray-700 block">Descrição</span>
              <p className="text-sm text-gray-600 mt-1">{boleto.descricao}</p>
            </div>

            <div>
              <span className="text-sm font-medium text-gray-700 block">Data de Vencimento</span>
              <p className="text-sm text-gray-600 mt-1">{formatDate(boleto.dataVencimento)}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={checkboxId}
                  checked={usarDataVencimento}
                  onChange={(e) => setUsarDataVencimento(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor={checkboxId} className="text-sm text-gray-700">
                  Pago na data de vencimento ({formatDate(boleto.dataVencimento)})
                </label>
              </div>

              {!usarDataVencimento && (
                <Input
                  label="Data de Pagamento"
                  type="date"
                  value={dataCustom}
                  onChange={(e) => setDataCustom(e.target.value)}
                  required
                />
              )}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
              <p className="text-xs text-yellow-700">
                <strong>Atenção:</strong> Esta ação não criará uma transação no sistema. Use a opção
                "Pagar" se quiser registrar o pagamento como uma transação.
              </p>
            </div>
          </Sheet.Body>

          <Sheet.Footer>
            <Button variant="outline" onClick={onClose} disabled={marcarPago.isPending}>
              Cancelar
            </Button>
            <Button onClick={handleMarcar} disabled={marcarPago.isPending}>
              {marcarPago.isPending ? 'Marcando...' : 'Confirmar'}
            </Button>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  );
};
