import { computed, reactive, ref, type Ref } from 'vue';
import { sortBy, toggleSort, type Sort } from '@/shared/lib/sort';

export function useSortable<T extends object>(
  items: () => T[],
  defaultColumn: Extract<keyof T, string>,
) {
  type Column = Extract<keyof T, string>;

  const defaultSort: Sort<Column> = { sort: defaultColumn, dir: 'asc' };
  const current = ref(defaultSort) as Ref<Sort<Column>>;
  const sortedItems = computed(() => sortBy(items(), current.value));

  function toggle(column: Column) {
    current.value = toggleSort(current.value, column, defaultSort);
  }

  return reactive({ sortedItems, current, toggle });
}
