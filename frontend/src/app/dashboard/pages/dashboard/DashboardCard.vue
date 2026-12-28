<template>
  <Card class="gap-4">
    <CardHeader class="flex items-center justify-between gap-4">
      <CardTitle>
        <h2>{{ title }}</h2>
      </CardTitle>
      <slot name="action" />
    </CardHeader>
    <CardContent class="px-2">
      <slot v-if="source.data" />
      <AppErrorState
        v-else-if="source.hasFailed"
        title="We couldn't load this"
        :icon="IconCloudOff"
        @retry="source.reload"
      />
      <AppSkeletonGroup
        v-else
        class="flex flex-col gap-2.5 px-4"
        :label="`Loading ${title}`"
      >
        <Skeleton
          v-for="row in skeletonRows"
          :key="row"
          class="h-8"
        />
      </AppSkeletonGroup>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { IconCloudOff } from '@tabler/icons-vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';

defineProps<{
  title: string;
  /** What `useApiData` returned for the card. */
  source: { data?: unknown; hasFailed: boolean; reload: () => unknown };
  skeletonRows: number;
}>();
</script>
