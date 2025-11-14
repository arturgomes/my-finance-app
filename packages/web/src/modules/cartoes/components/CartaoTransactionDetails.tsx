import type { CartaoConsumo } from '@my-billings/shared';
import { Button, Sheet } from '@my-billings/ui';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type CartaoTransactionDetailsProps = {
  cartao: CartaoConsumo | null;
  isOpen: boolean;
  onClose: () => void;
};

export const CartaoTransactionDetails = ({
  cartao,
  isOpen,
  onClose,
}: CartaoTransactionDetailsProps) => {
  if (!cartao) {
    return null;
  }

  const handleOpenChange = (details: { open: boolean }) => {
    if (!details.open) {
      onClose();
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "dd 'de' MMM", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const sortedTransacoes = cartao.transacoes
    ? [...cartao.transacoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
    : [];

  return (
    <Sheet.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Sheet.Portal>
        <Sheet.Overlay />
        <Sheet.Content side="right" className="w-[400px] sm:w-[540px]">
          <Sheet.Close />
          <Sheet.Header>
            <Sheet.Title>
              {cartao.nome} •••• {cartao.ultimosDigitos}
            </Sheet.Title>
            <Sheet.Description>
              Consumo do mês: {formatCurrency(cartao.consumoMensal)}
              {cartao.limite && (
                <span className="ml-2 text-sm">({cartao.percentualUtilizado}% do limite)</span>
              )}
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body>
            {!sortedTransacoes || sortedTransacoes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Nenhuma transação neste período.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {sortedTransacoes.map((transacao) => (
                  <div
                    key={transacao._id}
                    className="flex items-start justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{transacao.descricao}</p>
                      <p className="text-sm text-gray-500">{formatDate(transacao.data)}</p>
                    </div>
                    <div className="ml-4 text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(transacao.valor)}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{transacao.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Sheet.Body>

          <Sheet.Footer>
            <Button type="button" variant="outline" onClick={onClose} fullWidth>
              Fechar
            </Button>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  );
};
