import { reactive, ref, shallowRef, watch } from 'vue';
import { ApiError, apiGet } from '@/shared/lib/api';

export function useApiData<T>(path: () => string) {
  const data = shallowRef<T>();
  const isLoading = ref(false);
  const hasFailed = ref(false);
  const isNotFound = ref(false);
  let latestRequest: symbol;

  async function load() {
    const request = Symbol();

    latestRequest = request;
    isLoading.value = true;
    hasFailed.value = false;
    isNotFound.value = false;

    try {
      const result = await apiGet<T>(path());

      if (request === latestRequest) data.value = result;
    } catch (error) {
      if (request !== latestRequest) return;

      hasFailed.value = true;
      isNotFound.value = error instanceof ApiError && error.status === 404;
    } finally {
      if (request === latestRequest) isLoading.value = false;
    }
  }

  // `post` skips the request when the path changed because the page was left.
  watch(path, load, { immediate: true, flush: 'post' });

  return reactive({ data, isLoading, hasFailed, isNotFound, reload: load });
}
