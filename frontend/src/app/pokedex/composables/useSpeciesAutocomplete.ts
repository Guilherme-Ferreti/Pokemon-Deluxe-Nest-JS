import { reactive, ref, watch } from 'vue';
import { apiGet } from '@/shared/lib/api';
import type { SpeciesSummary } from '../types/species';

const SEARCH_DELAY = 450;

export function useSpeciesAutocomplete() {
  const search = ref('');
  const options = ref<SpeciesSummary[]>([]);
  const isSearching = ref(false);

  watch(search, (text, _, onCleanup) => {
    const controller = { isCancelled: false };

    async function findOptions() {
      const query = new URLSearchParams({ search: text });
      let result: SpeciesSummary[] = [];

      try {
        result = await apiGet(`/pokedex/autocomplete?${query}`);
      } catch {
        //
      }

      if (controller.isCancelled) return;

      options.value = result;
      isSearching.value = false;
    }

    isSearching.value = text.trim() !== '';

    if (!isSearching.value) return;

    const timeout = setTimeout(findOptions, SEARCH_DELAY);

    onCleanup(() => {
      controller.isCancelled = true;
      clearTimeout(timeout);
    });
  });

  return reactive({ search, options, isSearching });
}
