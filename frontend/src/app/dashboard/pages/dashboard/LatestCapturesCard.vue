<template>
  <DashboardCard
    title="Latest captures"
    data-test="latest-captures-card"
    :source="captures"
    :skeleton-rows="5"
  >
    <ul
      v-if="captures.data?.length"
      class="flex flex-col divide-y"
    >
      <li
        v-for="capture in captures.data"
        :key="capture.id"
        class="flex items-center gap-3 px-4 py-2 text-sm"
        data-test="latest-captures-card__capture-item"
      >
        <SpeciesPortrait
          class="shrink-0"
          :url="capture.portrait"
          :name="capture.pokemonName"
        />
        <span class="flex-1">
          <PlayerNameLink
            :id="capture.playerId"
            :name="capture.playerName"
          />
          {{ capture.source === 'egg' ? 'hatched' : 'caught' }}
          <strong>{{ capture.pokemonName }}</strong>
          Lv {{ capture.level }}
        </span>
        <span class="text-xs text-muted-foreground">
          {{ formatTimeAgo(capture.capturedAt) }}
        </span>
      </li>
    </ul>
    <p
      v-else
      class="px-4 text-sm text-muted-foreground"
      data-test="latest-captures-card__empty-state"
    >
      No notable captures yet.
    </p>
  </DashboardCard>
</template>

<script setup lang="ts">
import PlayerNameLink from '@/shared/components/game/PlayerNameLink.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { useApiData } from '@/shared/composables/useApiData';
import { formatTimeAgo } from '@/shared/lib/time';
import type { LatestCapture } from '../../types/dashboard';
import DashboardCard from './DashboardCard.vue';

const captures = useApiData<LatestCapture[]>(
  () => '/dashboard/latest-captures',
);
</script>
