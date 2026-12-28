<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Missions"
      description="Finish missions to earn boost stones, TMs and more."
    >
      <p
        v-if="missions.data"
        class="text-sm text-muted-foreground"
      >
        New daily missions in
        <MissionResetCountdown
          class="font-semibold text-foreground"
          :resets-at="missions.data.resetsAt"
          @complete="missions.reload"
        />
      </p>
    </AppPageHeader>
    <MissionsTabs
      v-if="missions.data"
      :missions="missions.data"
    />
    <AppErrorState
      v-else-if="missions.hasFailed"
      title="We couldn't load your missions"
      data-test="missions__error-state"
      :icon="IconTargetArrow"
      @retry="missions.reload"
    />
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading your missions"
    >
      <Skeleton class="h-9 w-full max-w-xs" />
      <Skeleton
        v-for="index in 4"
        :key="index"
        class="h-32 rounded-xl"
      />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconTargetArrow } from '@tabler/icons-vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import MissionResetCountdown from '../../components/MissionResetCountdown.vue';
import { useMissions } from '../../composables/useMissions';
import MissionsTabs from './MissionsTabs.vue';

const missions = useMissions();

const breadcrumbs = [{ name: 'Missions', to: { name: 'missions' } }];
</script>
