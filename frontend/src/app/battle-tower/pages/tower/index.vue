<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Battle Tower"
      description="Climb as high as you can with 6 Pokémon. Damage carries over between floors."
    />
    <AppErrorState
      v-if="tower.hasFailed"
      title="We couldn't load the Battle Tower"
      data-test="tower__error-state"
      :icon="IconBuildingCastle"
      @retry="tower.reload"
    />
    <template v-else-if="tower.data">
      <BattleInProgressNotice
        v-if="tower.data.isBattleOngoing"
        description="Finish it before your next Tower battle."
      />
      <TowerStats :tower="tower.data" />
      <template v-if="tower.data.activeRun">
        <Alert
          v-if="tower.data.activeRun.isCheckpointReached"
          class="border-green-600/40 bg-green-50 text-green-800 dark:border-green-400/40 dark:bg-green-950 dark:text-green-300"
          data-test="tower__checkpoint-alert"
        >
          <IconHeartPlus />
          <AlertTitle>Checkpoint! Your team was fully healed.</AlertTitle>
        </Alert>
        <TowerRunCard
          :run="tower.data.activeRun"
          :top-floor="tower.data.topFloor"
          :is-battle-ongoing="tower.data.isBattleOngoing"
        />
      </template>
      <TowerRunSummaryCard
        v-else-if="tower.data.endedRun && !isStartingNewRun"
        :run="tower.data.endedRun"
        :top-floor="tower.data.topFloor"
        @start-new-run="isStartingNewRun = true"
      />
      <TowerLobbyCard
        v-else
        :team-size="tower.data.teamSize"
        :box-picker-size="tower.data.boxPickerSize"
      />
    </template>
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading the Battle Tower"
    >
      <Skeleton class="h-24 rounded-xl sm:max-w-md" />
      <Skeleton class="h-96 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconBuildingCastle, IconHeartPlus } from '@tabler/icons-vue';
import { ref, watch } from 'vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import BattleInProgressNotice from '@/shared/components/game/BattleInProgressNotice.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Alert, AlertTitle } from '@/shared/components/ui/alert';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useTower } from '../../composables/useTower';
import TowerLobbyCard from './TowerLobbyCard.vue';
import TowerRunCard from './TowerRunCard.vue';
import TowerRunSummaryCard from './TowerRunSummaryCard.vue';
import TowerStats from './TowerStats.vue';

const tower = useTower();

const isStartingNewRun = ref(false);

const breadcrumbs = [{ name: 'Battle Tower', to: { name: 'battle-tower' } }];

watch(
  () => tower.data?.activeRun,
  (activeRun) => {
    if (activeRun) isStartingNewRun.value = false;
  },
);
</script>
