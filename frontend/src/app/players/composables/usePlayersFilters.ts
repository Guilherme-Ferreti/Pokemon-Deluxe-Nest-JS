import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { parseText } from '@/shared/lib/query';

const MAX_SEARCH_LENGTH = 50;

export function usePlayersFilters() {
  const route = useRoute();

  return computed(() => ({
    search: parseText(route.query.search).trim().slice(0, MAX_SEARCH_LENGTH),
  }));
}
