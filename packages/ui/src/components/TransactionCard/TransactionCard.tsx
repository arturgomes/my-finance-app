// TransactionCard - Namespace export

import { TransactionCardActions } from './TransactionCardActions';
import { TransactionCardAmount } from './TransactionCardAmount';
import { TransactionCardBadges } from './TransactionCardBadges';
import { TransactionCardBody } from './TransactionCardBody';
import { TransactionCardFooter } from './TransactionCardFooter';
import { TransactionCardHeader } from './TransactionCardHeader';
import { TransactionCardMeta } from './TransactionCardMeta';
import { TransactionCardPaymentDetails } from './TransactionCardPaymentDetails';
import { TransactionCardRoot } from './TransactionCardRoot';
import { TransactionCardTitle } from './TransactionCardTitle';

export const TransactionCard = {
  Root: TransactionCardRoot,
  Header: TransactionCardHeader,
  Body: TransactionCardBody,
  Footer: TransactionCardFooter,
  Title: TransactionCardTitle,
  Badges: TransactionCardBadges,
  Meta: TransactionCardMeta,
  PaymentDetails: TransactionCardPaymentDetails,
  Amount: TransactionCardAmount,
  Actions: TransactionCardActions,
};
