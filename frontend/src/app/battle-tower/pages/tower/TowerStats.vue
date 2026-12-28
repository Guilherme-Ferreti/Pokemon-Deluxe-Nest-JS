<template>
  <div
    class="grid grid-cols-2 gap-4 sm:max-w-md"
    data-test="tower-stats"
  >
    <Card class="gap-1.5 p-4">
      <span class="text-xs text-muted-foreground">Best floor</span>
      <strong
        class="text-2xl tabular-nums"
        data-test="tower-stats__best-floor-indicator"
      >
        {{ formatNumber(tower.bestTowerFloor) }}
      </strong>
    </Card>
    <Card class="gap-1.5 p-4">
      <span class="text-xs text-muted-foreground">Battle Points</span>
      <strong
        class="text-2xl tabular-nums"
        data-test="tower-stats__battle-points-indicator"
      >
        {{ formatNumber(tower.battlePoints) }}
      </strong>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { Card } from '@/shared/components/ui/card';
import { formatNumber } from '@/shared/lib/utils';
import type { Tower } from '../../types/tower';

defineProps<{
  tower: Tower;
}>();
</script>
