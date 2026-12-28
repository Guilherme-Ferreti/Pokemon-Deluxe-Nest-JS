import { useRoute } from 'vue-router';
import { usePaginatedList } from '@/shared/composables/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { MarketListing } from '../types/trade';
import { useMarketFilters } from './useMarketFilters';

export function useMarketListings() {
  const route = useRoute();
  const filters = useMarketFilters();

  return usePaginatedList<MarketListing>(() => {
    const query = new URLSearchParams({
      ...toQuery(filters.value),
      page: String(parsePage(route.query.page)),
    });

    return `/trading/listings?${query}`;
  });
}
