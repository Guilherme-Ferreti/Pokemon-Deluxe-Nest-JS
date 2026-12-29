import { useSearchParams } from 'react-router';
import { usePaginatedList } from '@/shared/hooks/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { BoxPokemon } from '../types/box-pokemon';
import { useBoxFilters } from './useBoxFilters';

export function useBoxPokemon() {
  const [searchParams] = useSearchParams();
  const filters = useBoxFilters();

  const query = new URLSearchParams({
    ...toQuery(filters),
    page: String(parsePage(searchParams.get('page'))),
  });

  return usePaginatedList<BoxPokemon>(`/box?${query}`);
}
