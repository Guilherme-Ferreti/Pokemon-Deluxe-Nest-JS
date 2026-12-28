<template>
  <span class="flex items-center gap-1.5 text-xs">
    <span
      class="font-semibold text-muted-foreground"
      aria-hidden="true"
    >
      HP:
    </span>
    <HpProgress
      :class="progressClass"
      :percentage="Math.ceil((pokemon.currentHp / pokemon.maxHp) * 100)"
      :label="`${pokemon.name} HP`"
    />
    <span class="whitespace-nowrap tabular-nums">
      {{ pokemon.currentHp }} / {{ pokemon.maxHp }}
    </span>
  </span>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import HpProgress from '@/shared/components/game/HpProgress.vue';
import type { BattlePokemon } from '../../types/battle';

defineProps<{
  pokemon: BattlePokemon;
  progressClass: HTMLAttributes['class'];
}>();
</script>
