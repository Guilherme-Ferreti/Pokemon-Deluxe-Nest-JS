import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { toSearch } from '@/shared/lib/query';

/** Changes only the query of the page, which keeps its scroll position. */
export function useSetQuery() {
  const navigate = useNavigate();

  return useCallback(
    async (query: Record<string, string>, { replace = false } = {}) => {
      await navigate(
        { search: toSearch(query) },
        { replace, preventScrollReset: true },
      );
    },
    [navigate],
  );
}
