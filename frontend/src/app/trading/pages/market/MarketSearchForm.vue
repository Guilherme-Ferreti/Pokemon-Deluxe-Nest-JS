<template>
  <form
    data-test="market-search-form"
    @submit.prevent="form.submit"
  >
    <Card class="gap-3 p-4">
      <div class="flex gap-2">
        <AppInput
          v-model="form.values.search"
          type="search"
          name="search"
          placeholder="Search by species..."
          :icon="IconSearch"
        />
        <MarketFiltersDialog
          v-model:types="form.values.types"
          v-model:is-shiny="form.values.isShiny"
          v-model:min-boost="form.values.minBoost"
          v-model:min-level="form.values.minLevel"
          :active-filters-count="activeFilters.length"
          @apply="form.submit"
          @close="form.discardChanges"
        />
      </div>
      <ul
        v-if="activeFilters.length > 0"
        class="flex flex-wrap gap-1.5"
        data-test="market-search-form__filter-list"
      >
        <li
          v-for="filter in activeFilters"
          :key="filter.key"
        >
          <Badge
            variant="secondary"
            class="gap-1 py-0.5 pr-0.5"
          >
            {{ filter.label }}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="size-5"
              :aria-label="`Remove filter ${filter.label}`"
              :data-test="`market-search-form__remove-${filter.key}-button`"
              @click="removeFilter(filter.without)"
            >
              <IconX />
            </Button>
          </Badge>
        </li>
      </ul>
    </Card>
  </form>
</template>

<script setup lang="ts">
import { IconSearch, IconX } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { useSearchForm } from '@/shared/composables/useSearchForm';
import { pokemonTypeLabels } from '@/shared/lib/labels';
import { useMarketFilters } from '../../composables/useMarketFilters';
import {
  minBoostLabels,
  minLevelLabels,
  shinyLabels,
  type MarketFilters,
} from '../../types/market-filters';
import MarketFiltersDialog from './MarketFiltersDialog.vue';

type ActiveFilter = {
  key: string;
  label: string;
  without: Partial<MarketFilters>;
};

const filters = useMarketFilters();
const form = useSearchForm(filters);

const activeFilters = computed<ActiveFilter[]>(() => {
  const { types, isShiny, minBoost, minLevel } = filters.value;

  const active: ActiveFilter[] = types.map((type) => ({
    key: `type-${type}`,
    label: pokemonTypeLabels[type],
    without: { types: types.filter((other) => other !== type) },
  }));

  if (isShiny) {
    active.push({
      key: 'shiny',
      label: shinyLabels[isShiny],
      without: { isShiny: '' },
    });
  }

  if (minBoost) {
    active.push({
      key: 'min-boost',
      label: `Boost ${minBoostLabels[minBoost]}`,
      without: { minBoost: '' },
    });
  }

  if (minLevel) {
    active.push({
      key: 'min-level',
      label: minLevelLabels[minLevel] ?? '',
      without: { minLevel: '' },
    });
  }

  return active;
});

function removeFilter(without: Partial<MarketFilters>) {
  Object.assign(form.values, without);
  form.submit();
}
</script>
