<template>
  <div
    class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
    :class="{ 'opacity-55': mission.isClaimed }"
  >
    <span class="min-w-40 flex-[1_1_200px] font-medium">
      {{ mission.description }}
    </span>
    <span
      v-if="mission.isClaimed"
      class="text-sm text-muted-foreground"
    >
      Claimed ✓ · {{ describeReward(mission.reward) }}
    </span>
    <template v-else>
      <MissionProgress
        class="flex-[1_1_200px]"
        :mission="mission"
      />
      <MissionRewardList :reward="mission.reward" />
      <MissionClaimButton
        v-if="mission.isCompleted"
        :mission="mission"
        :max-stack="maxStack"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { describeReward } from '../../lib/missions';
import type { Mission } from '../../types/missions';
import MissionClaimButton from './MissionClaimButton.vue';
import MissionProgress from './MissionProgress.vue';
import MissionRewardList from './MissionRewardList.vue';

defineProps<{
  mission: Mission;
  maxStack: number;
}>();
</script>
