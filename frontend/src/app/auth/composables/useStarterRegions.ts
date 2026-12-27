import { useAsyncState } from '@vueuse/core';
import { reactive } from 'vue';
import { apiGet } from '@/shared/lib/api';
import type { StarterRegion } from '../types/starter-region';

const request = useAsyncState(
  () => apiGet<StarterRegion[]>('/auth/starters'),
  [],
  { immediate: false },
);

export function useStarterRegions() {
  if (!request.isReady.value && !request.isLoading.value) {
    void request.executeImmediate();
  }

  return reactive({
    regions: request.state,
    isLoading: request.isLoading,
    error: request.error,
    retry: request.executeImmediate,
  });
}
