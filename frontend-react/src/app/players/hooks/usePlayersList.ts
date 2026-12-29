import { useSearchParams } from 'react-router';
import { usePaginatedList } from '@/shared/hooks/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { PlayerSummary } from '../types/player';
import { usePlayersFilters } from './usePlayersFilters';

export function usePlayersList() {
  const [searchParams] = useSearchParams();
  const filters = usePlayersFilters();

  const query = new URLSearchParams({
    ...toQuery(filters),
    page: String(parsePage(searchParams.get('page'))),
  });

  return usePaginatedList<PlayerSummary>(`/players?${query}`);
}
