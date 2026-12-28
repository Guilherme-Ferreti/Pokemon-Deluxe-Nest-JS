<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Explore"
      description="Pick an area to look for wild Pokémon."
    />
    <AppErrorState
      v-if="areas.hasFailed"
      title="We couldn't load the areas"
      data-test="explore__error-state"
      :icon="IconTrees"
      @retry="areas.reload"
    />
    <template v-else-if="areas.data">
      <BattleInProgressNotice
        v-if="areas.data.isBattleOngoing"
        description="Finish it before exploring again."
      />
      <div class="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
        <AreaCard
          v-for="area in areas.data.areas"
          :key="area.slug"
          :area="area"
        />
      </div>
    </template>
    <AppSkeletonGroup
      v-else
      class="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4"
      label="Loading the areas"
    >
      <Skeleton
        v-for="index in 9"
        :key="index"
        class="h-48 rounded-xl"
      />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconTrees } from '@tabler/icons-vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import BattleInProgressNotice from '@/shared/components/game/BattleInProgressNotice.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useAreas } from '../../composables/useAreas';
import AreaCard from './AreaCard.vue';

const areas = useAreas();

const breadcrumbs = [
  { name: 'Explore', to: { name: 'explore' } },
  { name: 'List' },
];
</script>
