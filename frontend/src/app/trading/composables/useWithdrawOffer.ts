import { apiDelete } from '@/shared/lib/api';
import type { TradeOffer } from '../types/trade';
import { useTradeAction } from './useTradeAction';

export function useWithdrawOffer(offer: () => TradeOffer) {
  return useTradeAction({
    send: () => apiDelete(`/trading/offers/${offer().id}`),
    successToast: () => ({
      title: 'Offer withdrawn',
      description: 'Your Pokémon and items are back with you.',
    }),
  });
}
