import { useSearchParams } from 'react-router';
import { usePaginatedList } from '@/shared/hooks/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { SpeciesListItem } from '../types/species';
import { usePokedexFilters } from './usePokedexFilters';

export function useSpeciesList() {
  const [searchParams] = useSearchParams();
  const filters = usePokedexFilters();

  const query = new URLSearchParams({
    ...toQuery(filters),
    page: String(parsePage(searchParams.get('page'))),
  });

  return usePaginatedList<SpeciesListItem>(`/pokedex/species?${query}`);
}
