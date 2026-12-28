<template>
  <Tabs
    v-model="selectedTab"
    class="gap-4"
    data-test="trainers-tabs"
  >
    <TabsList class="h-auto max-w-full flex-wrap justify-start">
      <TabsTrigger
        v-for="(label, tab) in tabLabels"
        :key="tab"
        :value="tab"
        :data-test="`trainers-tabs__${tab}-button`"
      >
        {{ label }}
      </TabsTrigger>
    </TabsList>
    <BattleInProgressNotice
      v-if="list.isBattleOngoing"
      description="Finish it before challenging a trainer."
    />
    <Card
      v-if="shownTrainers.length > 0"
      class="gap-0 divide-y py-0"
      data-test="trainers-list"
    >
      <TrainerRow
        v-for="trainer in shownTrainers"
        :key="trainer.id"
        :trainer="trainer"
      />
    </Card>
    <Card
      v-else
      class="py-0"
    >
      <AppEmptyState
        title="No trainers match your search"
        description="Try another name, or another tab."
        data-test="trainers__empty-state"
        :icon="IconSearch"
      />
    </Card>
  </Tabs>
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import BattleInProgressNotice from '@/shared/components/game/BattleInProgressNotice.vue';
import { Card } from '@/shared/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/composables/useTabInUrl';
import { trainerCategoryLabels } from '@/shared/lib/labels';
import type { TrainerList } from '../../types/trainer';
import TrainerRow from './TrainerRow.vue';

const props = defineProps<{
  list: TrainerList;
  search: string;
}>();

const tabLabels = { all: 'All', ...trainerCategoryLabels };

const selectedTab = useTabInUrl(tabLabels, 'all');

const shownTrainers = computed(() => {
  const term = props.search.trim().toLowerCase();

  return props.list.trainers.filter(
    ({ name, category }) =>
      (selectedTab.value === 'all' || category === selectedTab.value) &&
      name.toLowerCase().includes(term),
  );
});
</script>
