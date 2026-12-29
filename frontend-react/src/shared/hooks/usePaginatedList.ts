import type { PaginatedList } from '@/shared/types/list';
import { useApiData } from './useApiData';

export function usePaginatedList<T>(path: string) {
  const { data, isLoading, hasFailed, reload } =
    useApiData<PaginatedList<T>>(path);

  return { list: data, isLoading, hasFailed, reload };
}
