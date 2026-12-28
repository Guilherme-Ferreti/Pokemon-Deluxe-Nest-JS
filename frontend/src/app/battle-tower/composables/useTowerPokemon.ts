import { refDebounced } from '@vueuse/core';
import { reactive, ref, toRef } from 'vue';
import { useApiData } from '@/shared/composables/useApiData';
import { toQuery } from '@/shared/lib/query';
import type { TowerPokemon } from '../types/tower';

const SEARCH_DELAY = 450;

export function useTowerPokemon(from: 'party' | 'box') {
  const search = ref('');
  const appliedSearch = refDebounced(search, SEARCH_DELAY);

  const request = useApiData<TowerPokemon[]>(() => {
    const query = new URLSearchParams(
      toQuery({ from, search: appliedSearch.value.trim() }),
    );

    return `/battle-tower/pokemon?${query}`;
  });

  return reactive({
    search,
    list: toRef(request, 'data'),
    isLoading: toRef(request, 'isLoading'),
    hasFailed: toRef(request, 'hasFailed'),
    reload: request.reload,
  });
}
