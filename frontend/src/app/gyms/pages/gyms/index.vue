<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Gyms"
      description="Earn every badge of a region to challenge its Elite Four."
    />
    <Tabs
      v-model="region"
      class="gap-4"
      data-test="gyms-region-tabs"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <TabsList class="h-auto max-w-full flex-wrap justify-start">
          <TabsTrigger
            v-for="(label, value) in regionLabels"
            :key="value"
            :value="value"
            :data-test="`gyms-region-tabs__${value}-button`"
          >
            {{ label }}
          </TabsTrigger>
        </TabsList>
        <strong
          v-if="gyms.data"
          class="text-sm tabular-nums"
          data-test="gyms-region-tabs__badge-count-indicator"
        >
          Badges {{ badgeCount }} / {{ gyms.data.gyms.length }}
        </strong>
      </div>
      <AppErrorState
        v-if="gyms.hasFailed"
        title="We couldn't load the gyms"
        data-test="gyms__error-state"
        :icon="IconAward"
        @retry="gyms.reload"
      />
      <template v-else-if="gyms.data">
        <BattleInProgressNotice
          v-if="gyms.data.isBattleOngoing"
          description="Finish it before challenging a gym."
        />
        <GymBadgeCase
          :key="region"
          :gyms="gyms.data.gyms"
        />
        <AppErrorState
          v-if="gyms.eliteFour.hasFailed"
          title="We couldn't load the Elite Four"
          data-test="elite-four__error-state"
          :icon="IconAward"
          @retry="gyms.eliteFour.reload"
        />
        <template v-else-if="gyms.eliteFour.data">
          <EliteFourCard
            v-if="gyms.eliteFour.data.members.length > 0"
            :region="region"
            :elite-four="gyms.eliteFour.data"
            :gym-count="gyms.data.gyms.length"
            :badge-count="badgeCount"
            @quit="gyms.eliteFour.reload"
          />
        </template>
        <AppSkeletonGroup
          v-else
          label="Loading the Elite Four"
        >
          <Skeleton class="h-32 rounded-xl" />
        </AppSkeletonGroup>
      </template>
      <AppSkeletonGroup
        v-else
        class="flex flex-col gap-4"
        label="Loading the gyms"
      >
        <div
          class="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3"
        >
          <Skeleton
            v-for="index in 8"
            :key="index"
            class="h-40 rounded-xl"
          />
        </div>
        <Skeleton class="h-32 rounded-xl" />
      </AppSkeletonGroup>
    </Tabs>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconAward } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import BattleInProgressNotice from '@/shared/components/game/BattleInProgressNotice.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/composables/useTabInUrl';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { regionLabels } from '@/shared/lib/labels';
import { useGyms } from '../../composables/useGyms';
import EliteFourCard from './EliteFourCard.vue';
import GymBadgeCase from './GymBadgeCase.vue';

const region = useTabInUrl(regionLabels, 'kanto', 'region');

const gyms = useGyms(() => region.value);

const badgeCount = computed(
  () => gyms.data?.gyms.filter(({ isWon }) => isWon).length ?? 0,
);

const breadcrumbs = computed(() => [
  { name: 'Gyms', to: { name: 'gyms' } },
  { name: regionLabels[region.value] },
]);
</script>
