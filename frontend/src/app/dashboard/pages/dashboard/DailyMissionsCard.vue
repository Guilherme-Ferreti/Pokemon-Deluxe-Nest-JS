<template>
  <DashboardCard
    title="Daily missions"
    data-test="daily-missions-card"
    :source="dailies"
    :skeleton-rows="4"
  >
    <template #action>
      <span
        v-if="dailies.data"
        class="text-xs text-muted-foreground"
      >
        New in
        <MissionResetCountdown
          :resets-at="dailies.data.resetsAt"
          @complete="dailies.reload"
        />
      </span>
    </template>
    <template v-if="dailies.data">
      <ul class="flex flex-col divide-y">
        <li
          v-for="mission in dailies.data.missions"
          :key="mission.id"
          class="flex items-center gap-3 px-4 py-2 text-sm"
          :data-test="`daily-missions-card__${mission.difficulty}-item`"
        >
          <MissionDifficultyBadge :difficulty="mission.difficulty" />
          <span class="flex-1">{{ mission.description }}</span>
          <span
            class="tabular-nums"
            :class="
              mission.isCompleted
                ? 'font-semibold text-green-700 dark:text-green-400'
                : 'text-muted-foreground'
            "
          >
            {{ formatNumber(mission.progress) }} /
            {{ formatNumber(mission.target) }}
            <template v-if="mission.isCompleted">✓</template>
          </span>
        </li>
      </ul>
      <div class="mt-3 flex items-center justify-between px-4 text-sm">
        <span data-test="daily-missions-card__streak">
          <strong>Streak:</strong>
          {{ countOf(dailies.data.streak, 'day') }}
        </span>
        <Button
          variant="link"
          size="sm"
          class="px-0"
          as-child
        >
          <RouterLink :to="{ name: 'missions' }">All missions</RouterLink>
        </Button>
      </div>
    </template>
  </DashboardCard>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import MissionDifficultyBadge from '@/app/missions/components/MissionDifficultyBadge.vue';
import MissionResetCountdown from '@/app/missions/components/MissionResetCountdown.vue';
import { Button } from '@/shared/components/ui/button';
import { useApiData } from '@/shared/composables/useApiData';
import { countOf, formatNumber } from '@/shared/lib/utils';
import type { DailyMissions } from '../../types/dashboard';
import DashboardCard from './DashboardCard.vue';

const dailies = useApiData<DailyMissions>(() => '/dashboard/daily-missions');
</script>
