<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppEmptyState
      v-if="species.isNotFound"
      title="Pokémon not found"
      description="There's no such Pokémon in the Pokédex."
      data-test="species__not-found-state"
      :icon="IconPokeball"
    >
      <Button
        as-child
        variant="outline"
      >
        <RouterLink :to="{ name: 'pokedex' }">Back to the Pokédex</RouterLink>
      </Button>
    </AppEmptyState>
    <AppEmptyState
      v-else-if="species.hasFailed"
      title="We couldn't load this Pokémon"
      description="Please try again in a moment."
      data-test="species__error-state"
      :icon="IconPokeball"
    >
      <Button
        type="button"
        variant="outline"
        @click="species.reload"
      >
        Try again
      </Button>
    </AppEmptyState>
    <template v-else-if="species.data">
      <AppSection
        class="flex-wrap items-center justify-center @3xl/main-content:flex-row @3xl/main-content:justify-between"
      >
        <SpeciesSearchInput class="w-full max-w-89" />
        <NavigationLinks :species="species.data" />
      </AppSection>
      <div
        class="space-y-4 transition-opacity"
        :class="{ 'opacity-60': species.isLoading }"
        :aria-busy="species.isLoading"
      >
        <div
          class="grid items-start gap-4 @2xl/main-content:grid-cols-2 @4xl/main-content:grid-cols-3 @4xl/main-content:grid-rows-[auto_1fr]"
        >
          <section class="@2xl/main-content:col-span-2">
            <SpeciesHero :species="species.data" />
          </section>
          <div
            class="flex flex-col gap-4 @4xl/main-content:col-start-3 @4xl/main-content:row-span-2 @4xl/main-content:row-start-1"
          >
            <section>
              <OverviewCard :species="species.data" />
            </section>
            <section>
              <EvolutionChainCard :species="species.data" />
            </section>
          </div>
          <div
            class="grid items-start gap-4 @4xl/main-content:col-span-2 @4xl/main-content:grid-cols-2"
          >
            <section>
              <DamageTakenCard :species="species.data" />
            </section>
            <section>
              <CatchStatisticsCard :species="species.data" />
            </section>
          </div>
        </div>
        <section>
          <BaseMovesCard :species="species.data" />
        </section>
      </div>
    </template>
    <AppSkeletonGroup
      v-else
      class="grid gap-4 @2xl/main-content:grid-cols-2 @4xl/main-content:grid-cols-3"
      label="Loading the Pokémon"
    >
      <Skeleton class="h-64 rounded-xl @2xl/main-content:col-span-2" />
      <Skeleton class="h-64 rounded-xl" />
      <Skeleton class="h-64 rounded-xl @2xl/main-content:col-span-2" />
      <Skeleton class="h-64 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconPokeball } from '@tabler/icons-vue';
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppSection from '@/shared/components/content/AppSection.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { setPageTitle } from '@/shared/lib/page-title';
import { useSpecies } from '../../composables/useSpecies';
import BaseMovesCard from './BaseMovesCard.vue';
import CatchStatisticsCard from './CatchStatisticsCard.vue';
import DamageTakenCard from './DamageTakenCard.vue';
import EvolutionChainCard from './EvolutionChainCard.vue';
import NavigationLinks from './NavigationLinks.vue';
import OverviewCard from './OverviewCard.vue';
import SpeciesHero from './SpeciesHero.vue';
import SpeciesSearchInput from './SpeciesSearchInput.vue';

const species = useSpecies();

const breadcrumbs = computed(() => [
  { name: 'Pokédex', to: { name: 'pokedex' } },
  { name: species.isNotFound ? 'Not found' : (species.data?.name ?? 'View') },
]);

watch(
  () => species.data,
  (data) => setPageTitle(data?.name),
);
</script>
