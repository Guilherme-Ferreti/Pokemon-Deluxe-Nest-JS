<template>
  <Card
    class="flex-row flex-wrap items-center gap-x-4 gap-y-3 px-6"
    :class="{
      'border-amber-400 ring-1 ring-amber-400 dark:border-amber-500 dark:ring-amber-500':
        isStreakBonus,
      'border-green-600/40 ring-1 ring-green-600/20 dark:border-green-400/40 dark:ring-green-400/20':
        !isStreakBonus && isClaimable(mission),
      'opacity-55': mission.isClaimed,
    }"
    :data-test="testId"
  >
    <div class="flex min-w-0 flex-[1_1_280px] flex-col gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <MissionDifficultyBadge
          v-if="mission.difficulty"
          :difficulty="mission.difficulty"
        />
        <Badge
          v-else
          variant="outline"
          class="border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
        >
          Streak bonus
        </Badge>
        <span class="font-semibold">{{ mission.description }}</span>
      </div>
      <MissionProgress
        v-if="!isStreakBonus"
        :mission="mission"
      />
      <MissionRewardList
        v-if="!mission.isClaimed"
        :reward="mission.reward"
      />
    </div>
    <div class="ml-auto">
      <span
        v-if="mission.isClaimed"
        class="text-sm text-muted-foreground"
      >
        Claimed ✓
      </span>
      <MissionClaimButton
        v-else-if="mission.isCompleted"
        :mission="mission"
        :max-stack="maxStack"
        :data-test="`${testId}__claim-button`"
      />
      <MissionRerollButton
        v-else
        :mission="mission"
        :is-used="isRerollUsed"
        :data-test="`${testId}__reroll-button`"
      />
    </div>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import MissionDifficultyBadge from '../../components/MissionDifficultyBadge.vue';
import { isClaimable } from '../../lib/missions';
import type { Mission } from '../../types/missions';
import MissionClaimButton from './MissionClaimButton.vue';
import MissionProgress from './MissionProgress.vue';
import MissionRerollButton from './MissionRerollButton.vue';
import MissionRewardList from './MissionRewardList.vue';

const props = defineProps<{
  mission: Mission;
  isRerollUsed: boolean;
  maxStack: number;
}>();

const isStreakBonus = computed(() => props.mission.difficulty === null);

const testId = computed(
  () => `mission-${props.mission.difficulty ?? 'streak-bonus'}-card`,
);
</script>
