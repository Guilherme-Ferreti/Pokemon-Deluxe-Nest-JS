import { useRoute } from 'vue-router';
import { usePaginatedList } from '@/shared/composables/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { SpeciesListItem } from '../types/species';
import { usePokedexFilters } from './usePokedexFilters';

export function useSpeciesList() {
  const route = useRoute();
  const filters = usePokedexFilters();

  return usePaginatedList<SpeciesListItem>(() => {
    const query = new URLSearchParams({
      ...toQuery(filters.value),
      page: String(parsePage(route.query.page)),
    });

    return `/pokedex/species?${query}`;
  });
}
