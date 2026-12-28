import { reactive, toRef } from 'vue';
import type { PaginatedList } from '@/shared/types/list';
import { useApiData } from './useApiData';

export function usePaginatedList<T>(path: () => string) {
  const request = useApiData<PaginatedList<T>>(path);

  return reactive({
    list: toRef(request, 'data'),
    isLoading: toRef(request, 'isLoading'),
    hasFailed: toRef(request, 'hasFailed'),
    reload: request.reload,
  });
}
