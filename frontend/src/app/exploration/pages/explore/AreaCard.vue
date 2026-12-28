<template>
  <RouterLink
    class="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    :to="{ name: 'explore-area', params: { area: area.slug } }"
    :data-test="`area-card-${area.slug}-link`"
  >
    <Card
      class="h-full gap-0 overflow-hidden py-0 transition-colors group-hover:border-ring motion-reduce:transition-none"
    >
      <div
        class="flex h-24 items-end bg-linear-120 px-4 py-3 dark:from-muted dark:to-muted"
        :class="[gradientFrom[area.types[0]], gradientTo[area.types[1]]]"
      >
        <h2 class="text-lg font-bold text-foreground">
          {{ areaLabels[area.slug] }}
        </h2>
      </div>
      <div class="flex flex-col gap-3 px-4 pt-3 pb-4">
        <PokemonTypeBadges :types="area.types" />
        <span :class="cn(buttonVariants({ variant: 'outline' }), 'w-full')">
          Explore
        </span>
      </div>
    </Card>
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import { buttonVariants } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { areaLabels, type PokemonType } from '@/shared/lib/labels';
import { cn } from '@/shared/lib/utils';
import type { ExploreArea } from '../../types/exploration';

defineProps<{
  area: ExploreArea;
}>();

const gradientFrom: Record<PokemonType, string> = {
  fire: 'from-orange-100',
  water: 'from-blue-100',
  grass: 'from-green-100',
  electric: 'from-yellow-100',
  psychic: 'from-pink-100',
  ice: 'from-cyan-100',
  fighting: 'from-red-100',
  poison: 'from-purple-100',
  ground: 'from-amber-100',
  flying: 'from-sky-100',
  bug: 'from-lime-100',
  rock: 'from-stone-100',
  ghost: 'from-indigo-100',
  dragon: 'from-violet-100',
  dark: 'from-gray-200',
  steel: 'from-slate-100',
  normal: 'from-gray-100',
  fairy: 'from-rose-100',
};

const gradientTo: Record<PokemonType, string> = {
  fire: 'to-orange-100',
  water: 'to-blue-100',
  grass: 'to-green-100',
  electric: 'to-yellow-100',
  psychic: 'to-pink-100',
  ice: 'to-cyan-100',
  fighting: 'to-red-100',
  poison: 'to-purple-100',
  ground: 'to-amber-100',
  flying: 'to-sky-100',
  bug: 'to-lime-100',
  rock: 'to-stone-100',
  ghost: 'to-indigo-100',
  dragon: 'to-violet-100',
  dark: 'to-gray-200',
  steel: 'to-slate-100',
  normal: 'to-gray-100',
  fairy: 'to-rose-100',
};
</script>
