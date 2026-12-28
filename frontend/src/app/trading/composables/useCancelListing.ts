import { apiDelete } from '@/shared/lib/api';
import type { TradeListing } from '../types/trade';
import { useTradeAction } from './useTradeAction';

export function useCancelListing(listing: () => TradeListing) {
  return useTradeAction({
    send: () => apiDelete(`/trading/listings/${listing().id}`),
    successToast: () => ({
      title: 'Listing cancelled',
      description: `${listing().pokemon.name} is back in your Box.`,
    }),
  });
}
