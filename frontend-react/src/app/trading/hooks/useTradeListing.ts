import { useParams } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import type { TradeListing } from '../types/trade';

export function useTradeListing() {
  const { listingId = '' } = useParams();

  return useApiData<TradeListing>(
    `/trading/listings/${encodeURIComponent(listingId)}`,
  );
}
