import { useEffect, useState } from 'react';
import { apiGet } from '@/shared/lib/api';
import type { SpeciesSummary } from '../types/species';

const SEARCH_DELAY = 450;

export function useSpeciesAutocomplete() {
  const [search, setSearchText] = useState('');
  const [options, setOptions] = useState<SpeciesSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  function setSearch(text: string) {
    setSearchText(text);
    setIsSearching(text.trim() !== '');
  }

  useEffect(() => {
    if (search.trim() === '') return;

    let isCancelled = false;

    async function findOptions() {
      const query = new URLSearchParams({ search });
      let result: SpeciesSummary[] = [];

      try {
        result = await apiGet(`/pokedex/autocomplete?${query}`);
      } catch {
        // The API client already told the player what went wrong.
      }

      if (isCancelled) return;

      setOptions(result);
      setIsSearching(false);
    }

    const timeout = setTimeout(findOptions, SEARCH_DELAY);

    return () => {
      isCancelled = true;
      clearTimeout(timeout);
    };
  }, [search]);

  return { search, setSearch, options, isSearching };
}
