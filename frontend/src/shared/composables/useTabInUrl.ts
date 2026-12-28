import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { parseOption } from '@/shared/lib/query';

export function useTabInUrl<T extends string>(
  labels: Record<T, string>,
  defaultTab: T,
) {
  const route = useRoute();
  const router = useRouter();

  return computed({
    get: () => parseOption(route.query.tab, labels, defaultTab),
    set: (tab) => {
      void router.replace({ query: { ...route.query, tab } });
    },
  });
}
