<template>
  <div class="flex items-center gap-3">
    <Progress
      class="flex-1"
      :aria-label="`Progress of ${mission.description}`"
      :model-value="(mission.progress / mission.target) * 100"
    />
    <span
      class="min-w-16 text-right text-sm font-semibold tabular-nums"
      data-test="mission-progress__indicator"
    >
      {{ formatNumber(mission.progress) }} / {{ formatNumber(mission.target) }}
      <template v-if="mission.isCompleted">✓</template>
    </span>
  </div>
</template>

<script setup lang="ts">
import { Progress } from '@/shared/components/ui/progress';
import { formatNumber } from '@/shared/lib/utils';
import type { Mission } from '../../types/missions';

defineProps<{
  mission: Mission;
}>();
</script>
