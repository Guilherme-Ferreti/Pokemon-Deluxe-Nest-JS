<template>
  <ul
    v-if="trades.length > 0"
    class="flex flex-col divide-y"
  >
    <li
      v-for="trade in trades"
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
</template>

<script setup lang="ts">
import { formatTimeAgo } from '@/shared/lib/time';
import type { RecentTrade } from '../types/trade';
import RecentTradeSentence from './RecentTradeSentence.vue';

defineProps<{
  trades: RecentTrade[];
}>();
</script>
