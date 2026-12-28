<template>
  <button
    type="button"
    class="flex cursor-pointer flex-col items-center gap-2 rounded-xl border bg-card px-2.5 pt-4 pb-3.5 text-center transition-colors duration-200 hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
    :data-test="`gym-${gym.position}-badge-tile`"
  >
    <GymBadge :is-earned="gym.isWon" />
    <span class="text-sm font-semibold">{{ gym.badgeName }}</span>
    <PokemonTypeBadges
      v-if="gym.gymType"
      :types="[gym.gymType]"
    />
    <span class="text-xs text-muted-foreground">
      {{ gym.name }}<template v-if="gym.isWon"> · won</template>
    </span>
  </button>
</template>

<script setup lang="ts">
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import type { Gym } from '../../types/gym';
import GymBadge from './GymBadge.vue';

defineProps<{
  gym: Gym;
}>();
</script>
