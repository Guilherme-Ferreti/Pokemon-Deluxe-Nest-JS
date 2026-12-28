<template>
  <DashboardCard
    title="Waiting for you"
    data-test="waiting-for-you-card"
    :source="waiting"
    :skeleton-rows="3"
  >
    <ul
      v-if="items.length > 0"
      class="flex flex-col divide-y"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="flex items-center gap-3 px-4 py-2"
        :data-test="`waiting-for-you-card__${item.id}-item`"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
          aria-hidden="true"
        >
          <component
            :is="item.icon"
            class="size-4"
          />
        </span>
        <span class="flex-1 text-sm">{{ item.text }}</span>
        <Button
          variant="outline"
          size="sm"
          as-child
        >
          <RouterLink
            :to="item.to"
            :aria-label="`Go: ${item.text}`"
          >
            Go
          </RouterLink>
        </Button>
      </li>
    </ul>
    <p
      v-else
      class="flex items-center gap-3 px-4 text-sm text-muted-foreground"
      data-test="waiting-for-you-card__empty-state"
    >
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
        aria-hidden="true"
      >
        <IconCheck class="size-4" />
      </span>
      All caught up. Nothing needs you right now.
    </p>
  </DashboardCard>
</template>

<script setup lang="ts">
import { IconCheck } from '@tabler/icons-vue';
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { Button } from '@/shared/components/ui/button';
import { useApiData } from '@/shared/composables/useApiData';
import { describeWaitingItems } from '../../lib/waiting-items';
import type { Waiting } from '../../types/dashboard';
import DashboardCard from './DashboardCard.vue';

const waiting = useApiData<Waiting>(() => '/dashboard/waiting');

const items = computed(() =>
  waiting.data ? describeWaitingItems(waiting.data) : [],
);
</script>
