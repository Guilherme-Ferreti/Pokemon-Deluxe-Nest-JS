import { routes } from '@/shared/lib/routes';
import { formatMoney } from '@/shared/lib/utils';
import type { AppNotification } from '../types/notification';

export function describeNotification(notification: AppNotification): string {
  const { pokemonName } = notification;

  switch (notification.kind) {
    case 'offer-received':
      return `${notification.playerName} made an offer on your ${pokemonName}.`;
    case 'offer-accepted':
      return `${notification.playerName} accepted your offer for ${pokemonName}.`;
    case 'offer-declined':
      return `${notification.playerName} declined your offer for ${pokemonName}.`;
    case 'offer-returned':
      return `${notification.playerName}'s ${pokemonName} listing closed. Your offer was returned.`;
    case 'listing-expired':
      return `Your ${pokemonName} listing expired. ${formatMoney(notification.refund)} refunded.`;
  }
}

export const notificationLink = ({
  kind,
  listingId,
}: AppNotification): string =>
  kind === 'offer-received'
    ? routes.tradeListing(listingId)
    : routes.myTrades({ tab: 'history' });
