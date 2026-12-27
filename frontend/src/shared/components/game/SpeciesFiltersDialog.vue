<template>
  <AppSearchFiltersDialog
    tooltip-text="Filters"
    dialog-title="Filters"
    dialog-description="Use these filters to narrow down your search."
    :active-filters-count="activeFiltersCount"
    @reset="resetFilters"
    @close="$emit('close')"
    @apply="$emit('apply')"
  >
    <AppCheckboxGroup title="By type:">
      <AppCheckbox
        v-for="option in typeOptions"
        :key="option.value"
        v-model="selectedTypes"
        name="types[]"
        :label="option.label"
        :value="option.value"
        :disabled="
          selectedTypes.length >= 2 && !selectedTypes.includes(option.value)
        "
      />
    </AppCheckboxGroup>
    <AppCheckboxGroup title="By trait:">
      <AppCheckbox
        v-for="option in traitOptions"
        :key="option.value"
        v-model="selectedTraits"
        name="traits[]"
        :label="option.label"
        :value="option.value"
        :disabled="isTraitExcludedBySelection(option.value, selectedTraits)"
      />
    </AppCheckboxGroup>
    <AppCheckboxGroup title="By generation:">
      <AppCheckbox
        v-for="option in generationOptions"
        :key="option.value"
        v-model="selectedGenerations"
        name="generations[]"
        :label="option.label"
        :value="option.value"
      />
    </AppCheckboxGroup>
  </AppSearchFiltersDialog>
</template>

<script setup lang="ts" generic="Trait extends string">
import { computed } from 'vue';
import AppCheckbox from '@/shared/components/form/AppCheckbox.vue';
import AppCheckboxGroup from '@/shared/components/form/AppCheckboxGroup.vue';
import AppSearchFiltersDialog from '@/shared/components/list/AppSearchFiltersDialog.vue';
import {
  generationLabels,
  pokemonTypeLabels,
  toOptions,
  type Generation,
  type PokemonType,
} from '@/shared/lib/labels';
import { isTraitExcludedBySelection } from '@/shared/lib/traits';

const props = defineProps<{
  activeFiltersCount: number;
  traitLabels: Record<Trait, string>;
}>();

const emit = defineEmits<{
  apply: [];
  close: [];
}>();

const selectedTypes = defineModel<PokemonType[]>('types', { required: true });

const selectedTraits = defineModel<Trait[]>('traits', { required: true });

const selectedGenerations = defineModel<Generation[]>('generations', {
  required: true,
});

const typeOptions = toOptions(pokemonTypeLabels);
const traitOptions = computed(() => toOptions(props.traitLabels));
const generationOptions = toOptions<Generation>(generationLabels);

function resetFilters() {
  selectedTypes.value = [];
  selectedTraits.value = [];
  selectedGenerations.value = [];

  emit('apply');
}
</script>
