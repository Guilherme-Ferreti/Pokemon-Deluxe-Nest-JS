<template>
  <form
    class="flex gap-2"
    @submit.prevent="form.submit"
  >
    <AppInput
      v-model="form.values.search"
      type="search"
      name="search"
      placeholder="Search by name..."
      class="ml-auto @xl/section:max-w-1/3"
      :icon="IconSearch"
    />
    <MovesFiltersDialog
      v-model:types="form.values.types"
      v-model:ailments="form.values.ailments"
      v-model:traits="form.values.traits"
      :active-filters-count="activeFiltersCount"
      @apply="form.submit"
      @close="form.discardChanges"
    />
  </form>
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import { useSearchForm } from '@/shared/composables/useSearchForm';
import { useAttackdexFilters } from '../../composables/useAttackdexFilters';
import MovesFiltersDialog from './MovesFiltersDialog.vue';

const filters = useAttackdexFilters();
const form = useSearchForm(filters);

const activeFiltersCount = computed(
  () =>
    filters.value.types.length +
    filters.value.traits.length +
    filters.value.ailments.length,
);
</script>
