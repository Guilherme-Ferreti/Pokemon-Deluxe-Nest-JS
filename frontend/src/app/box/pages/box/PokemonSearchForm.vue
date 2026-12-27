<template>
  <form @submit.prevent="form.submit">
    <Card class="flex-row gap-2 p-4">
      <AppInput
        v-model="form.values.search"
        type="search"
        name="search"
        placeholder="Search by name..."
        :icon="IconSearch"
      />
      <SpeciesFiltersDialog
        v-model:types="form.values.types"
        v-model:traits="form.values.traits"
        v-model:generations="form.values.generations"
        :active-filters-count="activeFiltersCount"
        :trait-labels="pokemonTraitLabels"
        @apply="form.submit"
        @close="form.discardChanges"
      />
      <PokemonSortPopover
        v-model:sort="form.values.sort"
        v-model:dir="form.values.dir"
        @apply="form.submit"
        @close="form.discardChanges"
      />
    </Card>
  </form>
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import SpeciesFiltersDialog from '@/shared/components/game/SpeciesFiltersDialog.vue';
import { Card } from '@/shared/components/ui/card';
import { useSearchForm } from '@/shared/composables/useSearchForm';
import { useBoxFilters } from '../../composables/useBoxFilters';
import { pokemonTraitLabels } from '../../types/box-filters';
import PokemonSortPopover from './PokemonSortPopover.vue';

const filters = useBoxFilters();
const form = useSearchForm(filters);

const activeFiltersCount = computed(
  () =>
    filters.value.types.length +
    filters.value.traits.length +
    filters.value.generations.length,
);
</script>
