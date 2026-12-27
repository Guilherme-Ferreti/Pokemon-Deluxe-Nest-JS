<template>
  <TableHead
    class="px-0"
    :aria-sort="ariaSort"
    :data-test="`header-${column}`"
  >
    <button
      class="inline-flex size-full shrink-0 items-center gap-2 px-2 -outline-offset-1 [&_svg]:size-4"
      type="button"
      :aria-label="`Sort by ${title.toLowerCase()}`"
      @click="$emit('sort', column)"
    >
      <span>{{ title }}</span>
      <component :is="visibleIcon" />
    </button>
  </TableHead>
</template>

<script setup lang="ts" generic="Column extends string">
import {
  IconArrowsSort,
  IconSortAscending,
  IconSortAscendingLetters,
  IconSortDescending,
  IconSortDescendingLetters,
} from '@tabler/icons-vue';
import { computed } from 'vue';
import { TableHead } from '@/shared/components/ui/table';
import type { Sort } from '@/shared/lib/sort';

const props = defineProps<{
  title: string;
  column: Column;
  current: Sort<Column>;
  isText?: boolean;
}>();

defineEmits<{
  sort: [column: Column];
}>();

const visibleIcon = computed(() => {
  if (props.current.sort !== props.column) return IconArrowsSort;

  if (props.current.dir === 'asc') {
    return props.isText ? IconSortAscendingLetters : IconSortAscending;
  }

  return props.isText ? IconSortDescendingLetters : IconSortDescending;
});

const ariaSort = computed(() => {
  if (props.current.sort !== props.column) return 'none';

  return props.current.dir === 'asc' ? 'ascending' : 'descending';
});
</script>
