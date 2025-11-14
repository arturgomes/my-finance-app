import type { CartaoConsumo } from '@my-billings/shared';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CartaoListMensal } from './CartaoListMensal';

vi.mock('@my-billings/ui', () => ({
  CartaoCard: {
    Root: ({ children, cartao }: any) => <div data-testid={`cartao-${cartao._id}`}>{children}</div>,
    Header: ({ children }: any) => <div>{children}</div>,
    Title: () => <div>Card Title</div>,
    Badges: () => <div>Badges</div>,
    Body: ({ children }: any) => <div>{children}</div>,
    Info: () => <div>Card Info</div>,
    Limite: () => <div>Card Limite</div>,
    Footer: ({ children }: any) => <div>{children}</div>,
  },
}));

describe('CartaoListMensal', () => {
  const CONSUMO_MENSAL = 1500;
  const PERCENTUAL_UTILIZADO = 30;
  const LIMITE = 5000;

  const mockCartoes: CartaoConsumo[] = [
    {
      _id: 'cartao1',
      nome: 'Nubank Gold',
      tipo: 'credito',
      bandeira: 'visa',
      ultimosDigitos: '1234',
      limite: LIMITE,
      consumoMensal: CONSUMO_MENSAL,
      percentualUtilizado: PERCENTUAL_UTILIZADO,
      alertaLimite: false,
    },
    {
      _id: 'cartao2',
      nome: 'Inter Black',
      tipo: 'credito',
      bandeira: 'mastercard',
      ultimosDigitos: '5678',
      consumoMensal: 800,
      percentualUtilizado: 0,
      alertaLimite: false,
    },
  ];

  it('renders loading skeleton when isLoading is true', () => {
    const EXPECTED_SKELETONS = 3;

    render(<CartaoListMensal cartoes={[]} isLoading={true} />);

    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons).toHaveLength(EXPECTED_SKELETONS);
  });

  it('renders empty state when no cartoes', () => {
    render(<CartaoListMensal cartoes={[]} />);

    expect(screen.getByText('Nenhum cartão com movimentação neste mês.')).toBeInTheDocument();
  });

  it('renders list of cartoes', () => {
    render(<CartaoListMensal cartoes={mockCartoes} />);

    expect(screen.getByTestId('cartao-cartao1')).toBeInTheDocument();
    expect(screen.getByTestId('cartao-cartao2')).toBeInTheDocument();
  });

  it('calls onCartaoClick when cartao is clicked', async () => {
    const user = userEvent.setup();
    const mockOnClick = vi.fn();

    render(<CartaoListMensal cartoes={mockCartoes} onCartaoClick={mockOnClick} />);

    await user.click(screen.getByTestId('cartao-cartao1'));

    expect(mockOnClick).toHaveBeenCalledWith('cartao1');
  });

  it('applies cursor-pointer when onCartaoClick is provided', () => {
    const mockOnClick = vi.fn();

    const { container } = render(
      <CartaoListMensal cartoes={mockCartoes} onCartaoClick={mockOnClick} />
    );

    const clickableDiv = container.querySelector('.cursor-pointer');
    expect(clickableDiv).toBeInTheDocument();
  });

  it('does not apply cursor-pointer when onCartaoClick is not provided', () => {
    const { container } = render(<CartaoListMensal cartoes={mockCartoes} />);

    const clickableDiv = container.querySelector('.cursor-pointer');
    expect(clickableDiv).not.toBeInTheDocument();
  });

  it('shows transaction count when cartao has transacoes', () => {
    const TRANSACAO_COUNT = 5;
    const cartoesWithTransacoes: CartaoConsumo[] = [
      {
        ...mockCartoes[0],
        transacoes: Array(TRANSACAO_COUNT)
          .fill(null)
          .map((_, i) => ({
            _id: `trans${i}`,
            descricao: `Transacao ${i}`,
            valor: 100,
            data: '2025-01-15',
            categoriaId: 'cat1',
            status: 'efetivada',
          })),
      },
    ];

    render(<CartaoListMensal cartoes={cartoesWithTransacoes} onCartaoClick={vi.fn()} />);

    expect(screen.getByText('5 transações')).toBeInTheDocument();
  });

  it('shows singular transaction text when cartao has one transacao', () => {
    const cartoesWithOneTransacao: CartaoConsumo[] = [
      {
        ...mockCartoes[0],
        transacoes: [
          {
            _id: 'trans1',
            descricao: 'Transacao 1',
            valor: 100,
            data: '2025-01-15',
            categoriaId: 'cat1',
            status: 'efetivada',
          },
        ],
      },
    ];

    render(<CartaoListMensal cartoes={cartoesWithOneTransacao} onCartaoClick={vi.fn()} />);

    expect(screen.getByText('1 transação')).toBeInTheDocument();
  });

  it('does not show transaction count when onCartaoClick is not provided', () => {
    const cartoesWithTransacoes: CartaoConsumo[] = [
      {
        ...mockCartoes[0],
        transacoes: [
          {
            _id: 'trans1',
            descricao: 'Transacao 1',
            valor: 100,
            data: '2025-01-15',
            categoriaId: 'cat1',
            status: 'efetivada',
          },
        ],
      },
    ];

    render(<CartaoListMensal cartoes={cartoesWithTransacoes} />);

    expect(screen.queryByText('1 transação')).not.toBeInTheDocument();
  });

  it('renders correct number of cartoes', () => {
    render(<CartaoListMensal cartoes={mockCartoes} />);

    expect(screen.getByTestId('cartao-cartao1')).toBeInTheDocument();
    expect(screen.getByTestId('cartao-cartao2')).toBeInTheDocument();
  });
});
