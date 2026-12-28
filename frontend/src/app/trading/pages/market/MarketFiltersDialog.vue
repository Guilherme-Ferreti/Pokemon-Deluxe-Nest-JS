<template>
  <AppSearchFiltersDialog
    tooltip-text="Filters"
    dialog-title="Filters"
    dialog-description="Narrow the market down to the Pokémon you want."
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
    <AppCheckboxGroup title="Shine:">
      <AppCheckbox
        v-model="isShinyOnly"
        name="isShiny"
        label="Shiny only"
      />
    </AppCheckboxGroup>
    <div class="grid gap-4 sm:grid-cols-2">
      <AppSelect
        v-model="boostChoice"
        name="minBoost"
        label="Minimum boost"
        placeholder="Any"
        :options="boostOptions"
      />
      <AppSelect
        v-model="levelChoice"
        name="minLevel"
        label="Minimum level"
        placeholder="Any"
        :options="levelOptions"
      />
    </div>
  </AppSearchFiltersDialog>
</template>

<script setup lang="ts">
import { computed, type Ref } from 'vue';
import AppCheckbox from '@/shared/components/form/AppCheckbox.vue';
import AppCheckboxGroup from '@/shared/components/form/AppCheckboxGroup.vue';
import AppSelect from '@/shared/components/form/AppSelect.vue';
import AppSearchFiltersDialog from '@/shared/components/list/AppSearchFiltersDialog.vue';
import { pokemonTypeLabels, toOptions } from '@/shared/lib/labels';
import {
  minBoostLabels,
  minLevelLabels,
  type MarketFilters,
} from '../../types/market-filters';

defineProps<{
  activeFiltersCount: number;
}>();

const emit = defineEmits<{
  apply: [];
  close: [];
}>();

const selectedTypes = defineModel<MarketFilters['types']>('types', {
  required: true,
});
const isShiny = defineModel<MarketFilters['isShiny']>('isShiny', {
  required: true,
});
const minBoost = defineModel<string>('minBoost', { required: true });
const minLevel = defineModel<string>('minLevel', { required: true });

const ANY = { label: 'Any', value: 'any' };

const typeOptions = toOptions(pokemonTypeLabels);
const boostOptions = [ANY, ...toOptions(minBoostLabels)];
const levelOptions = [ANY, ...toOptions(minLevelLabels)];

const isShinyOnly = computed({
  get: () => isShiny.value === '1',
  set: (isChecked) => (isShiny.value = isChecked ? '1' : ''),
});

// A select can't have an empty value.
const asChoice = (threshold: Ref<string>) =>
  computed<string | number>({
    get: () => threshold.value || ANY.value,
    set: (choice) =>
      (threshold.value = choice === ANY.value ? '' : String(choice)),
  });

const boostChoice = asChoice(minBoost);
const levelChoice = asChoice(minLevel);

function resetFilters() {
  selectedTypes.value = [];
  isShiny.value = '';
  minBoost.value = '';
  minLevel.value = '';

  emit('apply');
}
</script>
