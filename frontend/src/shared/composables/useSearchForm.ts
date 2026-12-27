import { nextTick, reactive, ref, watch, type Ref } from 'vue';
import { useRouter } from 'vue-router';
import { toQuery } from '@/shared/lib/query';

const SEARCH_DELAY = 450;

export function useSearchForm<Filters extends { search: string }>(
  filters: Readonly<Ref<Filters>>,
) {
  const router = useRouter();
  const values = ref({ ...filters.value }) as Ref<Filters>;

  function submit() {
    void router.push({ query: toQuery(values.value) });
  }

  function resetValues() {
    values.value = { ...filters.value };
  }

  function discardChanges() {
    void nextTick(resetValues);
  }

  watch(filters, resetValues);

  watch(
    () => values.value.search,
    (search, _, onCleanup) => {
      if (search === filters.value.search) return;

      const timeout = setTimeout(submit, SEARCH_DELAY);

      onCleanup(() => clearTimeout(timeout));
    },
  );

  return reactive({ values, submit, discardChanges });
}
