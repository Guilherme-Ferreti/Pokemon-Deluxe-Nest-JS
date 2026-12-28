<template>
  <span class="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
    <PokemonTypeBadges :types="[move.type]" />
    <span class="tabular-nums">
      {{ move.power === null ? 'Status' : `Power ${move.power}` }}
    </span>
    <Tooltip v-if="move.hasStab">
      <TooltipTrigger as-child>
        <span
          class="cursor-help underline decoration-dotted underline-offset-2"
          tabindex="0"
        >
          STAB
        </span>
      </TooltipTrigger>
      <TooltipContent>Same type as the Pokémon: x1.5 damage</TooltipContent>
    </Tooltip>
  </span>
</template>

<script setup lang="ts">
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import type { KnownMove } from '../../types/pokemon-details';

defineProps<{
  move: KnownMove;
}>();
</script>
