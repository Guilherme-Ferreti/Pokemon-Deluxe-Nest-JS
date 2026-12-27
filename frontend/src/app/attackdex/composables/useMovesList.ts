import { useRoute } from 'vue-router';
import { usePaginatedList } from '@/shared/composables/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { Move } from '@/shared/types/move';
import { useAttackdexFilters } from './useAttackdexFilters';

export function useMovesList() {
  const route = useRoute();
  const filters = useAttackdexFilters();

  return usePaginatedList<Move>(() => {
    const query = new URLSearchParams({
      ...toQuery(filters.value),
      page: String(parsePage(route.query.page)),
    });

    return `/attackdex/moves?${query}`;
  });
}
