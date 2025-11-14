import type { Boleto } from '@my-billings/shared/types/boleto.types';
import { Button, Sheet } from '@my-billings/ui';
import { format } from 'date-fns';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { useContas } from '../../contas/hooks/useContas';
import { usePagarBoleto } from '../hooks/useBoletos';

type PagarBoletoDialogProps = {
  boleto: Boleto | null;
  open: boolean;
  onClose: () => void;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const PagarBoletoDialog = ({ boleto, open, onClose }: PagarBoletoDialogProps) => {
  const { data: contas } = useContas();
  const pagarBoleto = usePagarBoleto();
  const toast = useToast();

  const [dataPagamento, setDataPagamento] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [contaId, setContaId] = useState<string>('');

  const handleOpenChange = (details: { open: boolean }) => {
    if (!details.open) {
      onClose();
    }
  };

  if (!boleto) {
    return null;
  }

  const handlePagar = async () => {
    try {
      await pagarBoleto.mutateAsync({
        id: boleto._id,
        data: {
          dataPagamento,
          contaId: contaId || undefined,
        },
      });
      toast.success({
        title: 'Boleto pago!',
        description: 'Transação de despesa criada automaticamente.',
      });
      onClose();
    } catch (error) {
      toast.error({
        title: 'Erro ao pagar boleto',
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
            <Sheet.Title>Pagar Boleto</Sheet.Title>
            <Sheet.Description>
              Isso criará uma transação de despesa automaticamente
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body className="space-y-4">
            <div>
              <span className="text-sm font-medium text-gray-700 block">Descrição</span>
              <p className="text-sm text-gray-600 mt-1">{boleto.descricao}</p>
            </div>

            <div>
              <span className="text-sm font-medium text-gray-700 block">Valor</span>
              <p className="text-sm text-gray-600 mt-1">{formatCurrency(boleto.valor)}</p>
            </div>

            <Input
              label="Data de Pagamento"
              type="date"
              value={dataPagamento}
              onChange={(e) => setDataPagamento(e.target.value)}
              required
            />

            <Select
              label="Conta para Débito (opcional)"
              value={contaId}
              onChange={(e) => setContaId(e.target.value)}
            >
              <option value="">Selecione uma conta</option>
              {contas?.map((conta) => (
                <option key={conta._id} value={conta._id}>
                  {conta.nome} - {formatCurrency(conta.saldoAtual)}
                </option>
              ))}
            </Select>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <p className="text-xs text-blue-700">
                <strong>Nota:</strong> Ao pagar o boleto, uma transação de despesa será criada
                automaticamente. Se você selecionar uma conta, o valor será debitado dela.
              </p>
            </div>
          </Sheet.Body>

          <Sheet.Footer>
            <Button variant="outline" onClick={onClose} disabled={pagarBoleto.isPending}>
              Cancelar
            </Button>
            <Button onClick={handlePagar} disabled={pagarBoleto.isPending}>
              {pagarBoleto.isPending ? 'Pagando...' : 'Confirmar Pagamento'}
            </Button>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  );
};
