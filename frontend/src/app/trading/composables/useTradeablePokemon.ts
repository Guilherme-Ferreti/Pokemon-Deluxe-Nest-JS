import { refDebounced } from '@vueuse/core';
import { reactive, ref, toRef } from 'vue';
import { useApiData } from '@/shared/composables/useApiData';
import { toQuery } from '@/shared/lib/query';
import type { TradeablePokemon } from '../types/trade';

const SEARCH_DELAY = 450;

export function useTradeablePokemon() {
  const search = ref('');
  const appliedSearch = refDebounced(search, SEARCH_DELAY);

  const request = useApiData<TradeablePokemon[]>(() => {
    const query = new URLSearchParams(
      toQuery({ search: appliedSearch.value.trim() }),
    );

    return `/trading/tradeable-pokemon?${query}`;
  });

  return reactive({
    search,
    list: toRef(request, 'data'),
    isLoading: toRef(request, 'isLoading'),
    hasFailed: toRef(request, 'hasFailed'),
    reload: request.reload,
  });
}
