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
      />
    </AppCheckboxGroup>
    <AppCheckboxGroup title="By ailment:">
      <AppCheckbox
        v-for="option in ailmentOptions"
        :key="option.value"
        v-model="selectedAilments"
        name="ailments[]"
        :label="option.label"
        :value="option.value"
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
      />
    </AppCheckboxGroup>
  </AppSearchFiltersDialog>
</template>

<script setup lang="ts">
import AppCheckbox from '@/shared/components/form/AppCheckbox.vue';
import AppCheckboxGroup from '@/shared/components/form/AppCheckboxGroup.vue';
import AppSearchFiltersDialog from '@/shared/components/list/AppSearchFiltersDialog.vue';
import {
  ailmentLabels,
  pokemonTypeLabels,
  toOptions,
} from '@/shared/lib/labels';
import {
  moveTraitLabels,
  type AttackdexFilters,
} from '../../types/attackdex-filters';

defineProps<{
  activeFiltersCount: number;
}>();

const emit = defineEmits<{
  apply: [];
  close: [];
}>();

const selectedTypes = defineModel<AttackdexFilters['types']>('types', {
  required: true,
});

const selectedAilments = defineModel<AttackdexFilters['ailments']>('ailments', {
  required: true,
});

const selectedTraits = defineModel<AttackdexFilters['traits']>('traits', {
  required: true,
});

const typeOptions = toOptions(pokemonTypeLabels);
const ailmentOptions = toOptions(ailmentLabels);
const traitOptions = toOptions(moveTraitLabels);

function resetFilters() {
  selectedTypes.value = [];
  selectedAilments.value = [];
  selectedTraits.value = [];

  emit('apply');
}
</script>
