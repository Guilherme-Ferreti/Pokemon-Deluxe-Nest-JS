<template>
  <section
    class="flex flex-col gap-2"
    data-test="recent-trades-card"
  >
    <h2 class="text-base font-semibold">Recent trades</h2>
    <AppErrorState
      v-if="recentTrades.hasFailed"
      title="We couldn't load the recent trades"
      data-test="recent-trades-card__error-state"
      :icon="IconArrowsExchange"
      @retry="recentTrades.reload"
    />
    <AppSkeletonGroup
      v-else-if="!recentTrades.data"
      label="Loading the recent trades"
    >
      <Skeleton class="h-64 rounded-xl" />
    </AppSkeletonGroup>
    <Card
      v-else
      class="gap-0 py-2"
    >
      <ul
        v-if="recentTrades.data.length > 0"
        class="flex flex-col divide-y"
      >
        <li
          v-for="trade in recentTrades.data"
          :key="trade.id"
          class="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-4 py-2 text-sm"
          :data-test="`recent-trades-card__trade-${trade.id}-item`"
        >
          <RecentTradeSentence :trade="trade" />
          <span class="ml-auto text-xs text-muted-foreground">
            {{ formatTimeAgo(trade.tradedAt) }}
          </span>
        </li>
      </ul>
      <p
        v-else
        class="px-4 py-4 text-sm text-muted-foreground"
        data-test="recent-trades-card__empty-state"
      >
        No trades yet. The first one shows up here.
      </p>
    </Card>
  </section>
</template>

<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useApiData } from '@/shared/composables/useApiData';
import { formatTimeAgo } from '@/shared/lib/time';
import type { RecentTrade } from '../../types/trade';
import RecentTradeSentence from './RecentTradeSentence.vue';

const recentTrades = useApiData<RecentTrade[]>(() => '/trading/recent-trades');
</script>
