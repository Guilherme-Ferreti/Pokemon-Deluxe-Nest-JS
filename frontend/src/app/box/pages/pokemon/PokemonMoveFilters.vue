<template>
  <div class="flex flex-col gap-2">
    <AppFilterChipGroup
      v-model="sort"
      label="Sort by"
      visible-label="Sort by"
      :options="sortOptions"
      :test-id-prefix="`${testIdBlock}__sort`"
    />
    <AppFilterChipGroup
      v-model="type"
      label="Filter by type"
      visible-label="Filter by"
      all-label="All types"
      :options="typeOptions"
      :test-id-prefix="`${testIdBlock}__type`"
    />
  </div>
</template>

<script setup lang="ts">
import AppFilterChipGroup from '@/shared/components/list/AppFilterChipGroup.vue';
import type { PokemonType } from '@/shared/lib/labels';
import type { FilterOption } from '@/shared/types/list';
import type { MoveSort } from '../../composables/useMoveFilters';

defineProps<{
  typeOptions: FilterOption<PokemonType>[];
  testIdBlock: string;
}>();

const sort = defineModel<MoveSort>('sort', { required: true });
const type = defineModel<PokemonType | null>('type', { required: true });

const sortOptions: FilterOption<MoveSort>[] = [
  { value: 'name', label: 'Name' },
  { value: 'power', label: 'Power' },
];
</script>
