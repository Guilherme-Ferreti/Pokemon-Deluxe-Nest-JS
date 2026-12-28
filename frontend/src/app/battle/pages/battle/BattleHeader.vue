<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex items-center gap-3">
      <TrainerAvatar
        v-if="battle.trainer"
        :name="battle.trainer.name"
      />
      <AppPageHeader
        :title="title"
        :description="`${description} · Turn ${battle.turn}`"
      />
    </div>
    <EliteFourSteps
      v-if="battle.eliteFourRun"
      :steps="battle.eliteFourRun.steps"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import TrainerAvatar from '@/shared/components/game/TrainerAvatar.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { pokemonTypeLabels, regionLabels } from '@/shared/lib/labels';
import { setPageTitle } from '@/shared/lib/page-title';
import { formatNumber } from '@/shared/lib/utils';
import type { Battle } from '../../types/battle';
import EliteFourSteps from './EliteFourSteps.vue';

const props = defineProps<{
  battle: Battle;
}>();

const title = computed(() => {
  const { towerRun, trainer } = props.battle;

  return towerRun
    ? `Battle Tower · Floor ${formatNumber(towerRun.floor)}`
    : (trainer?.name ?? 'Wild battle');
});

const description = computed(() => {
  const { trainer, gym, eliteFourRun, towerRun, opponent } = props.battle;

  if (gym) {
    const type = gym.type ? ` · ${pokemonTypeLabels[gym.type]}` : '';

    return `${regionLabels[gym.region]} Gym ${gym.position}${type}`;
  }

  if (eliteFourRun) {
    const { region, battleNumber, steps } = eliteFourRun;

    return `${regionLabels[region]} Elite Four · battle ${battleNumber} of ${steps.length}`;
  }

  if (towerRun && trainer) return trainer.name;

  return trainer ? 'Trainer battle' : `A wild ${opponent.name} appeared`;
});

watch(title, (newTitle) => setPageTitle(newTitle), { immediate: true });
</script>
