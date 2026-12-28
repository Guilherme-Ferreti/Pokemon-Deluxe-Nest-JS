<template>
  <Tabs
    v-model="selectedTab"
    class="gap-4"
    data-test="missions-tabs"
  >
    <TabsList>
      <TabsTrigger
        value="daily"
        data-test="missions-tabs__daily-button"
      >
        {{ tabLabels.daily }}
      </TabsTrigger>
      <TabsTrigger
        value="achievements"
        data-test="missions-tabs__achievements-button"
      >
        {{ tabLabels.achievements }}
        <Badge
          v-if="claimableAchievementCount > 0"
          class="bg-green-700 text-white tabular-nums"
          data-test="missions-tabs__claimable-indicator"
          :aria-label="`${claimableAchievementCount} to claim`"
        >
          {{ claimableAchievementCount }}
        </Badge>
      </TabsTrigger>
    </TabsList>
    <TabsContent value="daily">
      <Card
        v-if="isAllDone"
        data-test="missions-tabs__all-done-card"
      >
        <AppEmptyState
          title="All done for today"
          :description="`You finished every daily mission. Your streak is now ${countOf(missions.streak, 'day')}.`"
          :icon="IconCheck"
        >
          <Button
            type="button"
            variant="outline"
            data-test="missions-tabs__see-achievements-button"
            @click="selectedTab = 'achievements'"
          >
            See achievements
          </Button>
        </AppEmptyState>
      </Card>
      <div
        v-else
        class="flex flex-col gap-4"
      >
        <MissionCard
          v-for="mission in [...missions.streakBonuses, ...missions.dailies]"
          :key="mission.id"
          :mission="mission"
          :is-reroll-used="missions.isRerollUsed"
          :max-stack="missions.maxStack"
        />
        <MissionStreakCard
          :streak="missions.streak"
          :bonus-every="missions.streakBonusEvery"
        />
      </div>
    </TabsContent>
    <TabsContent
      value="achievements"
      class="flex flex-col gap-6"
    >
      <MissionAchievementGroup
        v-for="group in missions.achievementGroups"
        :key="group.category"
        :group="group"
        :max-stack="missions.maxStack"
      />
    </TabsContent>
  </Tabs>
</template>

<script setup lang="ts">
import { IconCheck } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/composables/useTabInUrl';
import { countOf } from '@/shared/lib/utils';
import { isClaimable } from '../../lib/missions';
import type { Missions } from '../../types/missions';
import MissionAchievementGroup from './MissionAchievementGroup.vue';
import MissionCard from './MissionCard.vue';
import MissionStreakCard from './MissionStreakCard.vue';

const props = defineProps<{
  missions: Missions;
}>();

const tabLabels = { daily: 'Daily', achievements: 'Achievements' };

const selectedTab = useTabInUrl<keyof typeof tabLabels>(tabLabels, 'daily');

const isAllDone = computed(
  () =>
    props.missions.streakBonuses.length === 0 &&
    props.missions.dailies.every(({ isClaimed }) => isClaimed),
);

const claimableAchievementCount = computed(
  () =>
    props.missions.achievementGroups
      .flatMap(({ achievements }) => achievements)
      .filter(isClaimable).length,
);
</script>
