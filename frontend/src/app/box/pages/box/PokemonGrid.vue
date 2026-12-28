<template>
  <AppEmptyState
    v-if="box.hasFailed"
    title="We couldn't load your box"
    description="Please try again in a moment."
    data-test="pokemon-grid__error-state"
    :icon="IconPokeball"
  >
    <Button
      type="button"
      variant="outline"
      @click="box.reload"
    >
      Try again
    </Button>
  </AppEmptyState>
  <AppSkeletonGroup
    v-else-if="!box.list"
    class="grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] gap-4"
    label="Loading your box"
  >
    <Skeleton
      v-for="index in 12"
      :key="index"
      class="h-52 rounded-xl"
    />
  </AppSkeletonGroup>
  <template v-else-if="box.list.data.length > 0">
    <ul
      class="grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] gap-4 transition-opacity"
      :class="{ 'opacity-60': box.isLoading }"
      :aria-busy="box.isLoading"
      data-test="pokemon-grid"
    >
      <li
        v-for="pokemon in box.list.data"
        :key="pokemon.id"
      >
        <PokemonCard :pokemon="pokemon" />
      </li>
    </ul>
    <AppPagination
      :list="box.list"
      :scroll-to-top="true"
    />
  </template>
  <AppEmptyState
    v-else
    title="No Pokémon in your box"
    description="Catch some Pokémon to see them here."
    data-test="pokemon-grid__empty-state"
    :icon="IconPokeball"
  />
</template>

<script setup lang="ts">
import { IconPokeball } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPagination from '@/shared/components/list/AppPagination.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useBoxPokemon } from '../../composables/useBoxPokemon';
import PokemonCard from './PokemonCard.vue';

const box = useBoxPokemon();
</script>
