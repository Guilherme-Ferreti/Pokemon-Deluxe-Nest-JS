<template>
  <DashboardCard
    title="Recent trades"
    data-test="recent-trades-card"
    :source="trades"
    :skeleton-rows="5"
  >
    <template #action>
      <Button
        variant="link"
        size="sm"
        class="h-auto p-0"
        as-child
      >
        <RouterLink :to="{ name: 'trading' }">Trade market</RouterLink>
      </Button>
    </template>
    <RecentTradesList
      v-if="trades.data"
      :trades="trades.data"
    />
  </DashboardCard>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import RecentTradesList from '@/app/trading/components/RecentTradesList.vue';
import type { RecentTrade } from '@/app/trading/types/trade';
import { Button } from '@/shared/components/ui/button';
import { useApiData } from '@/shared/composables/useApiData';
import DashboardCard from './DashboardCard.vue';

const trades = useApiData<RecentTrade[]>(() => '/dashboard/recent-trades');
</script>
