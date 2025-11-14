import type { Boleto } from '@my-billings/shared/types/boleto.types';
import { Badge, Button, Card } from '@my-billings/ui';
import { differenceInDays, format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { AlertCircle, Check, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

type BoletoCardProps = {
  boleto: Boleto;
  onPagar: () => void;
  onMarcarPago: () => void;
};

const TIPO_LABELS: Record<string, string> = {
  agua: 'Água',
  luz: 'Luz',
  gas: 'Gás',
  internet: 'Internet',
  telefone: 'Telefone',
  condominio: 'Condomínio',
  iptu: 'IPTU',
  aluguel: 'Aluguel',
  outros: 'Outros',
};

const STATUS_LABELS: Record<string, string> = {
  pendente: 'Pendente',
  pago: 'Pago',
  vencido: 'Vencido',
  cancelado: 'Cancelado',
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, "dd 'de' MMMM 'de' yyyy", { locale: pt });
};

const getStatusVariant = (status: string): 'default' | 'success' | 'destructive' | 'secondary' => {
  const variants: Record<string, 'default' | 'success' | 'destructive' | 'secondary'> = {
    pendente: 'default',
    pago: 'success',
    vencido: 'destructive',
    cancelado: 'secondary',
  };
  return variants[status] || 'default';
};

export const BoletoCard = ({ boleto, onPagar, onMarcarPago }: BoletoCardProps) => {
  const navigate = useNavigate();
  const dataVencimento = new Date(boleto.dataVencimento);
  const diasAteVencimento = differenceInDays(dataVencimento, new Date());
  const isVencido = diasAteVencimento < 0;
  const isProximo = diasAteVencimento >= 0 && diasAteVencimento <= 7;
  const isPendente = boleto.status === 'pendente' || boleto.status === 'vencido';

  return (
    <Card.Root
      className={cn(
        'p-4',
        isVencido && boleto.status !== 'pago' && 'border-red-500 bg-red-50',
        isProximo && boleto.status === 'pendente' && 'border-yellow-500 bg-yellow-50'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-lg">{boleto.descricao}</h3>
            <Badge variant={getStatusVariant(boleto.status)}>{STATUS_LABELS[boleto.status]}</Badge>
            {boleto.recorrente && (
              <Badge variant="outline" className="text-xs">
                Recorrente
              </Badge>
            )}
            <Badge variant="secondary" className="text-xs">
              {TIPO_LABELS[boleto.tipo]}
            </Badge>
          </div>

          <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <p className="text-base font-semibold text-foreground">
              {formatCurrency(boleto.valor)}
            </p>

            <div className="flex items-center gap-1.5">
              {isVencido && boleto.status !== 'pago' ? (
                <>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-red-600 font-medium">
                    Vencido há {Math.abs(diasAteVencimento)}{' '}
                    {Math.abs(diasAteVencimento) === 1 ? 'dia' : 'dias'}
                  </span>
                </>
              ) : isProximo && boleto.status === 'pendente' ? (
                <>
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <span className="text-yellow-600 font-medium">
                    Vence em {diasAteVencimento} {diasAteVencimento === 1 ? 'dia' : 'dias'}
                  </span>
                </>
              ) : boleto.status === 'pago' ? (
                <>
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-green-600">
                    Pago em {boleto.dataPagamento ? formatDate(boleto.dataPagamento) : '-'}
                  </span>
                </>
              ) : boleto.status === 'cancelado' ? (
                <>
                  <XCircle className="h-4 w-4 text-gray-500" />
                  <span>Cancelado</span>
                </>
              ) : (
                <span>Vencimento: {formatDate(dataVencimento)}</span>
              )}
            </div>

            {boleto.fornecedor && <p>Fornecedor: {boleto.fornecedor}</p>}
            {boleto.mesReferencia && <p>Referência: {boleto.mesReferencia}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-2 ml-4">
          {isPendente ? (
            <>
              <Button size="sm" variant="outline" onClick={onMarcarPago}>
                Marcar Pago
              </Button>
              <Button size="sm" onClick={onPagar}>
                Pagar
              </Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => navigate(`/boletos/${boleto._id}`)}>
              Detalhes
            </Button>
          )}
        </div>
      </div>
    </Card.Root>
  );
};
