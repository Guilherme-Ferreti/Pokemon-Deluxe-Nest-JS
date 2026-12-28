<template>
  <div
    class="grid gap-4 sm:grid-cols-3"
    data-test="player-stat-grid"
  >
    <Card class="gap-1.5 p-4">
      <span class="text-xs text-muted-foreground">Pokédex</span>
      <span
        class="text-2xl font-bold tabular-nums"
        data-test="player-stat-grid__pokedex-count"
      >
        {{ formatNumber(player.pokedexCount) }}
        <span class="text-base font-medium text-muted-foreground">
          / {{ formatNumber(player.speciesCount) }}
        </span>
      </span>
      <Progress
        class="h-1.5"
        aria-label="Pokédex completion"
        :model-value="player.pokedexPercentage"
      />
      <span class="text-xs text-muted-foreground tabular-nums">
        {{ player.pokedexPercentage }}% of every species
      </span>
    </Card>
    <Card class="gap-1.5 p-4">
      <span class="text-xs text-muted-foreground">Shinies</span>
      <span
        class="text-2xl font-bold tabular-nums"
        data-test="player-stat-grid__shiny-count"
      >
        {{ formatNumber(player.shinyCount) }}
      </span>
      <span class="text-xs text-muted-foreground">owned now</span>
    </Card>
    <Card class="gap-1.5 p-4">
      <span class="text-xs text-muted-foreground">Best Battle Tower floor</span>
      <span
        class="text-2xl font-bold tabular-nums"
        data-test="player-stat-grid__tower-floor"
      >
        {{ hasClimbedTower ? formatNumber(player.bestTowerFloor) : '—' }}
      </span>
      <span class="text-xs text-muted-foreground">
        {{ hasClimbedTower ? 'Highest floor won' : 'Not climbed yet' }}
      </span>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Card } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { formatNumber } from '@/shared/lib/utils';
import type { PlayerProfile } from '../../types/player';

const props = defineProps<{
  player: PlayerProfile;
}>();

const hasClimbedTower = computed(() => props.player.bestTowerFloor > 0);
</script>
