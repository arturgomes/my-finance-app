// Payment Method Utilities - Icon and color mapping

export type PaymentMethod =
  | 'pix'
  | 'cartao-credito'
  | 'cartao-debito'
  | 'transferencia'
  | 'ted'
  | 'doc'
  | 'boleto'
  | 'dinheiro';

type PaymentMethodDisplay = {
  icon: string;
  color: string;
  label: string;
};

const PAYMENT_METHOD_MAP: Record<PaymentMethod, PaymentMethodDisplay> = {
  pix: {
    icon: '⚡',
    color: 'text-cyan-600',
    label: 'PIX',
  },
  'cartao-credito': {
    icon: '💳',
    color: 'text-purple-600',
    label: 'Cartão de Crédito',
  },
  'cartao-debito': {
    icon: '💳',
    color: 'text-blue-600',
    label: 'Cartão de Débito',
  },
  transferencia: {
    icon: '🏦',
    color: 'text-indigo-600',
    label: 'Transferência',
  },
  ted: {
    icon: '🏦',
    color: 'text-indigo-600',
    label: 'TED',
  },
  doc: {
    icon: '🏦',
    color: 'text-indigo-600',
    label: 'DOC',
  },
  boleto: {
    icon: '📄',
    color: 'text-orange-600',
    label: 'Boleto',
  },
  dinheiro: {
    icon: '💵',
    color: 'text-green-600',
    label: 'Dinheiro',
  },
};

const PAYMENT_KEYWORDS: Array<{ keywords: string[]; method: PaymentMethod }> = [
  { keywords: ['pix'], method: 'pix' },
  { keywords: ['crédito', 'credito'], method: 'cartao-credito' },
  { keywords: ['débito', 'debito'], method: 'cartao-debito' },
  { keywords: ['ted'], method: 'ted' },
  { keywords: ['doc'], method: 'doc' },
  { keywords: ['transferência', 'transferencia'], method: 'transferencia' },
  { keywords: ['boleto'], method: 'boleto' },
  { keywords: ['dinheiro'], method: 'dinheiro' },
];

export function normalizePaymentMethod(meioPagamento: string): PaymentMethod | null {
  const normalized = meioPagamento.toLowerCase().trim();

  for (const { keywords, method } of PAYMENT_KEYWORDS) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return method;
    }
  }

  return null;
}

export function getPaymentMethodDisplay(meioPagamento: string): PaymentMethodDisplay {
  const method = normalizePaymentMethod(meioPagamento);

  if (!method) {
    return {
      icon: '💰',
      color: 'text-gray-600',
      label: meioPagamento,
    };
  }

  return PAYMENT_METHOD_MAP[method];
}
