import type { CartaoConsumo } from '@my-billings/shared';
import { CartaoCard } from '@my-billings/ui';

type CartaoListMensalProps = {
  cartoes: CartaoConsumo[];
  isLoading?: boolean;
  onCartaoClick?: (cartaoId: string) => void;
};

export const CartaoListMensal = ({
  cartoes,
  isLoading = false,
  onCartaoClick,
}: CartaoListMensalProps) => {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!cartoes || cartoes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Nenhum cartão com movimentação neste mês.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {cartoes.map((cartao) => {
        const faturaData = {
          faturaAtual: cartao.consumoMensal,
          limiteDisponivel: cartao.limite ? cartao.limite - cartao.consumoMensal : 0,
          percentualUso: cartao.percentualUtilizado,
          alertaLimite: cartao.alertaLimite,
        };

        const cartaoForCard = {
          _id: cartao._id,
          nome: cartao.nome,
          tipo: cartao.tipo,
          bandeira: cartao.bandeira,
          ultimosDigitos: cartao.ultimosDigitos,
          limite: cartao.limite,
          ativo: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          usuarioId: '',
        };

        return (
          <div
            key={cartao._id}
            onClick={() => onCartaoClick?.(cartao._id)}
            className={onCartaoClick ? 'cursor-pointer' : ''}
          >
            <CartaoCard.Root cartao={cartaoForCard} faturaData={faturaData}>
              <CartaoCard.Header>
                <CartaoCard.Title />
                <CartaoCard.Badges />
              </CartaoCard.Header>

              <CartaoCard.Body>
                <CartaoCard.Info />
                <CartaoCard.Limite />
              </CartaoCard.Body>

              {onCartaoClick && (
                <CartaoCard.Footer>
                  <div />
                  <div className="text-sm text-gray-500">
                    {cartao.transacoes && cartao.transacoes.length > 0 && (
                      <span>
                        {cartao.transacoes.length}{' '}
                        {cartao.transacoes.length === 1 ? 'transação' : 'transações'}
                      </span>
                    )}
                  </div>
                </CartaoCard.Footer>
              )}
            </CartaoCard.Root>
          </div>
        );
      })}
    </div>
  );
};
