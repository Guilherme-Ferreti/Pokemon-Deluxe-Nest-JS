<template>
  <span class="flex min-w-0 flex-1 flex-col gap-0.5">
    <span class="flex items-start gap-1.5 text-sm">
      <span class="min-w-0 flex-1 leading-snug font-semibold wrap-anywhere">
        <PokemonDisplayName
          :name="pokemon.name"
          :gender="pokemon.gender"
        />
        <span
          v-if="pokemon.ailment && !pokemon.isFainted"
          class="ml-1 inline-flex align-middle"
        >
          <AilmentBadge :ailment="pokemon.ailment" />
        </span>
      </span>
      <span
        v-if="!pokemon.isActive"
        class="text-xs leading-5 whitespace-nowrap text-muted-foreground tabular-nums"
      >
        Lv {{ pokemon.level }}
      </span>
      <Badge
        v-if="pokemon.isFainted"
        variant="secondary"
      >
        Fainted
      </Badge>
    </span>
    <PokemonHp
      v-if="!pokemon.isActive"
      class="text-muted-foreground"
      progress-class="h-1.5 min-w-10"
      :pokemon="pokemon"
    />
  </span>
</template>

<script setup lang="ts">
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import { Badge } from '@/shared/components/ui/badge';
import type { BattleTeamMember } from '../../types/battle';
import AilmentBadge from './AilmentBadge.vue';
import PokemonHp from './PokemonHp.vue';

/** The battlefield already shows the level and HP of the active Pokémon. */
defineProps<{
  pokemon: BattleTeamMember;
}>();
</script>
