import { apiPost } from '@/shared/lib/api';
import type { TradeListing, TradeOffer } from '../types/trade';
import { useTradeAction } from './useTradeAction';

export function useAcceptOffer(
  listing: () => TradeListing,
  offer: () => TradeOffer,
) {
  return useTradeAction({
    send: () => apiPost(`/trading/offers/${offer().id}/accept`, {}),
    successToast: () => ({
      title: 'Traded!',
      description: `You traded ${listing().pokemon.name} to ${offer().offererUsername}.`,
    }),
  });
}
