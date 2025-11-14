// CartaoCard - Namespace export

import { CartaoCardActions } from './CartaoCardActions';
import { CartaoCardBadges } from './CartaoCardBadges';
import { CartaoCardBody } from './CartaoCardBody';
import { CartaoCardFooter } from './CartaoCardFooter';
import { CartaoCardHeader } from './CartaoCardHeader';
import { CartaoCardInfo } from './CartaoCardInfo';
import { CartaoCardLimite } from './CartaoCardLimite';
import { CartaoCardRoot } from './CartaoCardRoot';
import { CartaoCardTitle } from './CartaoCardTitle';

export const CartaoCard = {
  Root: CartaoCardRoot,
  Header: CartaoCardHeader,
  Body: CartaoCardBody,
  Footer: CartaoCardFooter,
  Title: CartaoCardTitle,
  Badges: CartaoCardBadges,
  Info: CartaoCardInfo,
  Limite: CartaoCardLimite,
  Actions: CartaoCardActions,
};
