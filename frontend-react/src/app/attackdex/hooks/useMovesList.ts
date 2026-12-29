import { useSearchParams } from 'react-router';
import { usePaginatedList } from '@/shared/hooks/usePaginatedList';
import { parsePage, toQuery } from '@/shared/lib/query';
import type { Move } from '@/shared/types/move';
import { useAttackdexFilters } from './useAttackdexFilters';

export function useMovesList() {
  const [searchParams] = useSearchParams();
  const filters = useAttackdexFilters();

  const query = new URLSearchParams({
    ...toQuery(filters),
    page: String(parsePage(searchParams.get('page'))),
  });

  return usePaginatedList<Move>(`/attackdex/moves?${query}`);
}
