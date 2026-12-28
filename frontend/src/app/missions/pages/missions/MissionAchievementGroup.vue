<template>
  <section
    class="flex flex-col gap-2"
    :aria-labelledby="titleId"
    :data-test="`mission-${group.category}-group`"
  >
    <div class="flex items-center justify-between gap-4">
      <h2
        :id="titleId"
        class="text-base font-semibold"
      >
        {{ labels[group.category] }}
      </h2>
      <span class="text-sm text-muted-foreground tabular-nums">
        {{ group.achievements.filter(({ isCompleted }) => isCompleted).length }}
        / {{ group.achievements.length }}
      </span>
    </div>
    <Card class="gap-0 divide-y py-0">
      <MissionAchievementRow
        v-for="(mission, index) in group.achievements"
        :key="mission.id"
        :mission="mission"
        :max-stack="maxStack"
        :data-test="`mission-${group.category}-${index + 1}-row`"
      />
    </Card>
  </section>
</template>

<script setup lang="ts">
import { useId } from 'vue';
import { Card } from '@/shared/components/ui/card';
import type { MissionAchievementGroup } from '../../types/missions';
import MissionAchievementRow from './MissionAchievementRow.vue';

defineProps<{
  group: MissionAchievementGroup;
  maxStack: number;
}>();

const titleId = useId();

const labels = {
  catching: 'Catching',
  battling: 'Battling',
  collection: 'Collection',
};
</script>
