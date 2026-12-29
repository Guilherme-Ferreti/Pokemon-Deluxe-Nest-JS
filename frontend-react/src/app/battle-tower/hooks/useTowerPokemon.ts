import { useState } from 'react';
import { useApiData } from '@/shared/hooks/useApiData';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { toQuery } from '@/shared/lib/query';
import type { TowerPokemon } from '../types/tower';

const SEARCH_DELAY = 450;

export function useTowerPokemon(from: 'party' | 'box') {
  const [search, setSearch] = useState('');
  const appliedSearch = useDebounced(search, SEARCH_DELAY);

  const query = new URLSearchParams(
    toQuery({ from, search: appliedSearch.trim() }),
  );

  const { data, isLoading, hasFailed, reload } = useApiData<TowerPokemon[]>(
    `/battle-tower/pokemon?${query}`,
  );

  return { search, setSearch, list: data, isLoading, hasFailed, reload };
}
