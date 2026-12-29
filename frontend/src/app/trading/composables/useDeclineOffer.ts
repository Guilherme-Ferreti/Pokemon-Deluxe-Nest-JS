import { apiPost } from '@/shared/lib/api';
import type { TradeOffer } from '../types/trade';
import { useTradeAction } from './useTradeAction';

export function useDeclineOffer(offer: () => TradeOffer) {
  return useTradeAction({
    send: () => apiPost(`/trading/offers/${offer().id}/decline`, {}),
    successToast: () => ({
      title: 'Offer declined',
      description: `${offer().offererUsername}'s offer went back to them.`,
    }),
  });
}
