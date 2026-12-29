import { useSearchParams } from 'react-router';
import { usePaginatedList } from '@/shared/hooks/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { MarketListing } from '../types/trade';
import { useMarketFilters } from './useMarketFilters';

export function useMarketListings() {
  const [searchParams] = useSearchParams();
  const filters = useMarketFilters();

  const query = new URLSearchParams({
    ...toQuery(filters),
    page: String(parsePage(searchParams.get('page'))),
  });

  return usePaginatedList<MarketListing>(`/trading/listings?${query}`);
}
