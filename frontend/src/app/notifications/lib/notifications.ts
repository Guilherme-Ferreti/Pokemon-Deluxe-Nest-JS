import type { RouteLocationRaw } from 'vue-router';
import { formatMoney } from '@/shared/lib/utils';
import type { AppNotification } from '../types/notification';

export function describeNotification(notification: AppNotification): string {
  const { pokemonName } = notification;

  switch (notification.kind) {
    case 'offer-received':
      return `${notification.playerUsername} made an offer on your ${pokemonName}.`;
    case 'offer-accepted':
      return `${notification.playerUsername} accepted your offer for ${pokemonName}.`;
    case 'offer-declined':
      return `${notification.playerUsername} declined your offer for ${pokemonName}.`;
    case 'offer-returned':
      return `${notification.playerUsername}'s ${pokemonName} listing closed. Your offer was returned.`;
    case 'listing-expired':
      return `Your ${pokemonName} listing expired. ${formatMoney(notification.refund)} refunded.`;
  }
}

export const notificationLink = ({
  kind,
  listingId,
}: AppNotification): RouteLocationRaw =>
  kind === 'offer-received'
    ? { name: 'trade-listing', params: { listingId } }
    : { name: 'my-trades', query: { tab: 'history' } };
