import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { parseText } from '@/shared/lib/query';

const MAX_SEARCH_LENGTH = 50;

/** The same object until the URL changes. */
export function usePlayersFilters() {
  const [searchParams] = useSearchParams();

  return useMemo<{ search: string }>(
    () => ({
      search: parseText(searchParams.get('search'))
        .trim()
        .slice(0, MAX_SEARCH_LENGTH),
    }),
    [searchParams],
  );
}
