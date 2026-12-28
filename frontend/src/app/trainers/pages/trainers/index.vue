<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Trainers"
      description="Battle trainers to earn money. Stronger trainers pay more."
    >
      <AppInput
        v-model="search"
        class="w-full sm:w-64"
        type="search"
        name="trainer-search"
        placeholder="Search by name"
        :icon="IconSearch"
      />
    </AppPageHeader>
    <AppErrorState
      v-if="trainers.hasFailed"
      title="We couldn't load the trainers"
      data-test="trainers__error-state"
      :icon="IconUsers"
      @retry="trainers.reload"
    />
    <TrainersTabs
      v-else-if="trainers.data"
      :list="trainers.data"
      :search="search"
    />
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading the trainers"
    >
      <Skeleton class="h-9 w-full max-w-md" />
      <Skeleton
        v-for="index in 6"
        :key="index"
        class="h-24 rounded-xl"
      />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconSearch, IconUsers } from '@tabler/icons-vue';
import { ref } from 'vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useTrainers } from '../../composables/useTrainers';
import TrainersTabs from './TrainersTabs.vue';

const trainers = useTrainers();

const search = ref('');

const breadcrumbs = [
  { name: 'Trainers', to: { name: 'trainers' } },
  { name: 'List' },
];
</script>
