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
      <RecentTradesList :trades="recentTrades.data" />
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
import RecentTradesList from '../../components/RecentTradesList.vue';
import type { RecentTrade } from '../../types/trade';

const recentTrades = useApiData<RecentTrade[]>(() => '/trading/recent-trades');
</script>
