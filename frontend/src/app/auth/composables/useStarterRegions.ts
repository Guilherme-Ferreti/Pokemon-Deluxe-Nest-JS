import { useAsyncState } from '@vueuse/core';
import { apiGet } from '@/shared/lib/api';
import type { StarterRegion } from '../types/starter-region';

export function useStarterRegions() {
  const { state, isLoading, error, executeImmediate } = useAsyncState(
    () => apiGet<StarterRegion[]>('/auth/starters'),
    [],
  );

  return { starterRegions: state, isLoading, error, retry: executeImmediate };
}
