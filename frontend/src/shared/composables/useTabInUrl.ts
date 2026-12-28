import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { parseOption } from '@/shared/lib/query';

export function useTabInUrl<T extends string>(
  labels: Record<T, string>,
  defaultTab: T,
  name = 'tab',
) {
  const route = useRoute();
  const router = useRouter();

  return computed({
    get: () => parseOption(route.query[name], labels, defaultTab),
    set: (tab) => {
      void router.replace({ query: { ...route.query, [name]: tab } });
    },
  });
}
