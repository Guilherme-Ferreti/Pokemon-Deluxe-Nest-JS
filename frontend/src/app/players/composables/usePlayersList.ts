import { useRoute } from 'vue-router';
import { usePaginatedList } from '@/shared/composables/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { PlayerSummary } from '../types/player';
import { usePlayersFilters } from './usePlayersFilters';

export function usePlayersList() {
  const route = useRoute();
  const filters = usePlayersFilters();

  return usePaginatedList<PlayerSummary>(() => {
    const query = new URLSearchParams({
      ...toQuery(filters.value),
      page: String(parsePage(route.query.page)),
    });

    return `/players?${query}`;
  });
}
