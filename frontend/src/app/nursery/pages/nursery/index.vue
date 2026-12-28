<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Nursery"
      description="Manage your Pokémon eggs."
    />
    <AppSection>
      <AppSectionHeading
        title="Your incubators"
        description="Place an egg in an empty incubator, then hatch it when it is ready."
      />
      <IncubatorsGrid
        v-if="nursery.data"
        :nursery="nursery.data"
        :disabled="nursery.isActing"
        @purchase="nursery.purchaseIncubator"
        @place-egg="nursery.placeEgg"
        @hatch="nursery.hatchEgg"
        @caught="nursery.reload"
        @egg-due="nursery.checkForReadyEggs"
      />
      <AppEmptyState
        v-else-if="nursery.hasFailed"
        title="We couldn't load your incubators"
        description="Please try again in a moment."
        data-test="incubators-grid__error-state"
        :icon="IconXMark"
      >
        <Button
          type="button"
          variant="outline"
          @click="nursery.reload"
        >
          Try again
        </Button>
      </AppEmptyState>
      <AppSkeletonGroup
        v-else
        class="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
        label="Loading your incubators"
      >
        <Skeleton
          v-for="index in 10"
          :key="index"
          class="h-68 rounded-xl"
        />
      </AppSkeletonGroup>
    </AppSection>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconXMark } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppSection from '@/shared/components/content/AppSection.vue';
import AppSectionHeading from '@/shared/components/content/AppSectionHeading.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useNursery } from '../../composables/useNursery';
import IncubatorsGrid from './IncubatorsGrid.vue';

const nursery = useNursery();

const breadcrumbs = [
  { name: 'Nursery', to: { name: 'nursery' } },
  { name: 'Incubators' },
];
</script>
