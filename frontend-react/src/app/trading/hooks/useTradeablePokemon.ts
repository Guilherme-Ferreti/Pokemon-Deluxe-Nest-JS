import { useState } from 'react';
import { useApiData } from '@/shared/hooks/useApiData';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { toQuery } from '@/shared/lib/query';
import type { TradeablePokemon } from '../types/trade';

const SEARCH_DELAY = 450;

export function useTradeablePokemon() {
  const [search, setSearch] = useState('');
  const appliedSearch = useDebounced(search, SEARCH_DELAY);

  const query = new URLSearchParams(toQuery({ search: appliedSearch.trim() }));

  const { data, isLoading, hasFailed, reload } = useApiData<TradeablePokemon[]>(
    `/trading/tradeable-pokemon?${query}`,
  );

  return { search, setSearch, list: data, isLoading, hasFailed, reload };
}
