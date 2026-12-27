import { useRoute } from 'vue-router';
import { usePaginatedList } from '@/shared/composables/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { BoxPokemon } from '../types/box-pokemon';
import { useBoxFilters } from './useBoxFilters';

export function useBoxPokemon() {
  const route = useRoute();
  const filters = useBoxFilters();

  return usePaginatedList<BoxPokemon>(() => {
    const query = new URLSearchParams({
      ...toQuery(filters.value),
      page: String(parsePage(route.query.page)),
    });

    return `/box?${query}`;
  });
}
