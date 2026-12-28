import { useAsyncState } from '@vueuse/core';
import { reactive } from 'vue';
import { apiGet } from '@/shared/lib/api';
import type { TradingRules } from '../types/trade';

const request = useAsyncState(
  () => apiGet<TradingRules>('/trading/rules'),
  null,
  { immediate: false },
);

export function useTradingRules() {
  if (!request.isReady.value && !request.isLoading.value) {
    void request.executeImmediate();
  }

  return reactive({ data: request.state });
}
