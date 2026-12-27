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
    <SpeciesFiltersDialog
      v-model:types="form.values.types"
      v-model:traits="form.values.traits"
      v-model:generations="form.values.generations"
      :active-filters-count="activeFiltersCount"
      :trait-labels="speciesTraitLabels"
      @apply="form.submit"
      @close="form.discardChanges"
    />
  </form>
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import SpeciesFiltersDialog from '@/shared/components/game/SpeciesFiltersDialog.vue';
import { useSearchForm } from '@/shared/composables/useSearchForm';
import { speciesTraitLabels } from '@/shared/lib/labels';
import { usePokedexFilters } from '../../composables/usePokedexFilters';

const filters = usePokedexFilters();
const form = useSearchForm(filters);

const activeFiltersCount = computed(
  () =>
    filters.value.types.length +
    filters.value.traits.length +
    filters.value.generations.length,
);
</script>
