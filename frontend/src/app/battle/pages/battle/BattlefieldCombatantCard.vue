<template>
  <div
    class="flex w-full min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-border bg-card/95 px-3 py-2.5 @sm/battlefield:max-w-60 @sm/battlefield:flex-none"
  >
    <div class="flex items-start gap-1.5">
      <PokemonDisplayName
        class="text-sm font-semibold"
        :name="pokemon.name"
        :gender="pokemon.gender"
      />
      <AilmentBadge
        v-if="pokemon.ailment"
        :ailment="pokemon.ailment"
      />
      <span
        class="ml-auto text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums"
      >
        Lv {{ pokemon.level }}
      </span>
    </div>
    <PokemonHp
      class="font-semibold"
      progress-class="h-2"
      :pokemon="pokemon"
    />
  </div>
</template>

<script setup lang="ts">
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import type { BattlePokemon } from '../../types/battle';
import AilmentBadge from './AilmentBadge.vue';
import PokemonHp from './PokemonHp.vue';

defineProps<{
  pokemon: BattlePokemon;
}>();
</script>
