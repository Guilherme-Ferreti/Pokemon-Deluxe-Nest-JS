import { reactive, ref, shallowRef, watch } from 'vue';
import { apiGet } from '@/shared/lib/api';
import type { PaginatedList } from '@/shared/types/list';

export function usePaginatedList<T>(path: () => string) {
  const list = shallowRef<PaginatedList<T>>();
  const isLoading = ref(false);
  const hasFailed = ref(false);
  let latestRequest: symbol;

  async function load() {
    const request = Symbol();

    latestRequest = request;
    isLoading.value = true;
    hasFailed.value = false;

    try {
      const result = await apiGet<PaginatedList<T>>(path());

      if (request === latestRequest) list.value = result;
    } catch {
      if (request === latestRequest) hasFailed.value = true;
    } finally {
      if (request === latestRequest) isLoading.value = false;
    }
  }

  // `post` skips the request when the path changed because the page was left.
  watch(path, load, { immediate: true, flush: 'post' });

  return reactive({ list, isLoading, hasFailed, retry: load });
}
