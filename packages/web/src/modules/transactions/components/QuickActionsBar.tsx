import type {
  CreateTransacaoRequest,
  MeioPagamento,
  TipoTransacao,
} from '@my-billings/shared/types/transacao.types';
import { Button } from '@my-billings/ui';
import { ArrowDownCircle, ArrowUpCircle, Banknote, CreditCard, Send } from 'lucide-react';

type QuickActionConfig = {
  label: string;
  icon: React.ReactNode;
  defaults: Partial<CreateTransacaoRequest>;
};

const QUICK_ACTIONS: QuickActionConfig[] = [
  {
    label: 'Depósito',
    icon: <ArrowDownCircle className="w-4 h-4" />,
    defaults: {
      tipo: 'receita' as TipoTransacao,
      meioPagamento: 'debito_conta' as MeioPagamento,
      recorrente: false,
      parcelada: false,
    },
  },
  {
    label: 'Pagamento',
    icon: <CreditCard className="w-4 h-4" />,
    defaults: {
      tipo: 'despesa' as TipoTransacao,
      meioPagamento: 'pix' as MeioPagamento,
      recorrente: false,
      parcelada: false,
    },
  },
  {
    label: 'Recebimento',
    icon: <ArrowUpCircle className="w-4 h-4" />,
    defaults: {
      tipo: 'receita' as TipoTransacao,
      meioPagamento: 'pix' as MeioPagamento,
      recorrente: false,
      parcelada: false,
    },
  },
  {
    label: 'Salário',
    icon: <Banknote className="w-4 h-4" />,
    defaults: {
      tipo: 'receita' as TipoTransacao,
      meioPagamento: 'debito_conta' as MeioPagamento,
      recorrente: false,
      parcelada: false,
    },
  },
  {
    label: 'Transferência',
    icon: <Send className="w-4 h-4" />,
    defaults: {
      tipo: 'transferencia' as TipoTransacao,
      meioPagamento: 'debito_conta' as MeioPagamento,
      recorrente: false,
      parcelada: false,
    },
  },
];

type QuickActionsBarProps = {
  onSelect: (defaults: Partial<CreateTransacaoRequest>) => void;
  onLoanPayment: () => void;
};

export function QuickActionsBar({ onSelect, onLoanPayment }: QuickActionsBarProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-700">Ações Rápidas</h3>
      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((action) => (
          <Button
            key={action.label}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelect(action.defaults)}
            className="flex items-center gap-2"
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onLoanPayment}
          className="flex items-center gap-2 border-blue-300 text-blue-700 hover:bg-blue-50"
        >
          <Banknote className="w-4 h-4" />
          Pagar Empréstimo
        </Button>
      </div>
    </div>
  );
}
