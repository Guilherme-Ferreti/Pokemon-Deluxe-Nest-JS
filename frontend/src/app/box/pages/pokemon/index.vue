<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppEmptyState
      v-if="pokemon.isNotFound"
      title="Pokémon not found"
      description="There's no such Pokémon in your Box."
      data-test="pokemon__not-found-state"
      :icon="IconPokeball"
    >
      <Button
        as-child
        variant="outline"
      >
        <RouterLink :to="{ name: 'box' }">Back to your Box</RouterLink>
      </Button>
    </AppEmptyState>
    <AppErrorState
      v-else-if="pokemon.hasFailed"
      title="We couldn't load this Pokémon"
      data-test="pokemon__error-state"
      :icon="IconPokeball"
      @retry="pokemon.reload"
    />
    <div
      v-else-if="pokemon.data"
      class="flex flex-col gap-4"
    >
      <PokemonHero :pokemon="pokemon.data" />
      <PokemonMovesCard :pokemon="pokemon.data" />
    </div>
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading the Pokémon"
    >
      <Skeleton class="h-72 rounded-xl" />
      <Skeleton class="h-96 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconPokeball } from '@tabler/icons-vue';
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { setPageTitle } from '@/shared/lib/page-title';
import { usePokemonDetails } from '../../composables/usePokemonDetails';
import PokemonHero from './PokemonHero.vue';
import PokemonMovesCard from './PokemonMovesCard.vue';

const pokemon = usePokemonDetails();

const breadcrumbs = computed(() => [
  { name: 'Box', to: { name: 'box' } },
  { name: pokemon.isNotFound ? 'Not found' : (pokemon.data?.name ?? 'View') },
]);

watch(
  () => pokemon.data?.name,
  (name) => setPageTitle(name),
);
</script>
