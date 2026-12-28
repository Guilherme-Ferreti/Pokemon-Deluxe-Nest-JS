<template>
  <AppErrorState
    v-if="species.hasFailed"
    title="We couldn't load the Pokémon"
    data-test="area-species-list__error-state"
    :icon="IconPokeball"
    @retry="species.reload"
  />
  <AppSkeletonGroup
    v-else-if="!species.visible"
    class="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-3"
    label="Loading the Pokémon"
  >
    <Skeleton
      v-for="index in 24"
      :key="index"
      class="h-18"
    />
  </AppSkeletonGroup>
  <template v-else>
    <AppInput
      v-model="species.search"
      type="search"
      name="species-search"
      placeholder="Search by name"
      :icon="IconSearch"
    />
    <AppFilterChipGroup
      v-model="species.type"
      label="Filter by type"
      all-label="All types"
      test-id-prefix="area-species-list__type"
      :options="species.typeOptions"
    />
    <p
      class="text-sm text-muted-foreground tabular-nums"
      role="status"
      data-test="area-species-list__count"
    >
      {{ species.visible.length }} of {{ species.total }} species
    </p>
    <ul
      v-if="species.visible.length > 0"
      class="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-3"
      data-test="area-species-list"
    >
      <li
        v-for="one in species.visible"
        :key="one.slug"
        class="flex flex-col items-center gap-1.5 text-center"
      >
        <SpeciesPortrait
          class="size-12"
          :url="one.portrait"
          :name="one.name"
        />
        <span class="text-xs font-medium">{{ one.name }}</span>
      </li>
    </ul>
    <AppEmptyState
      v-else
      title="No Pokémon match your search"
      description="Try another name or pick All types."
      data-test="area-species-list__no-match-empty-state"
      :icon="IconSearch"
    />
  </template>
</template>

<script setup lang="ts">
import { IconPokeball, IconSearch } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import AppFilterChipGroup from '@/shared/components/list/AppFilterChipGroup.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import type { Area } from '@/shared/lib/labels';
import { useAreaSpecies } from '../../composables/useAreaSpecies';

const props = defineProps<{
  area: Area;
}>();

const species = useAreaSpecies(props.area);
</script>
