<template>
  <Card
    v-if="history.length > 0"
    class="gap-0 py-0"
  >
    <ul
      class="flex flex-col divide-y"
      data-test="trade-history-list"
    >
      <li
        v-for="entry in history"
        :key="entry.id"
        class="flex flex-wrap items-center gap-3 px-4 py-3"
        :data-test="`trade-history-list__entry-${entry.id}`"
      >
        <TradeStatusBadge :status="entry.status" />
        <p class="min-w-0 flex-1 text-sm">
          <FinishedListingSentence
            v-if="entry.kind === 'listing'"
            :listing="entry"
          />
          <FinishedOfferSentence
            v-else
            :offer="entry"
          />
        </p>
        <span class="text-xs text-muted-foreground tabular-nums">
          {{ formatDate(entry.happenedAt) }}
        </span>
      </li>
    </ul>
  </Card>
  <AppEmptyState
    v-else
    title="Nothing finished yet"
    description="Trades, cancelled and expired listings, and offers that ended show up here."
    data-test="trade-history-list__empty-state"
    :icon="IconHistory"
  />
</template>

<script setup lang="ts">
import { IconHistory } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import { Card } from '@/shared/components/ui/card';
import { formatDate } from '@/shared/lib/time';
import TradeStatusBadge from '../../components/TradeStatusBadge.vue';
import type { MyTrades } from '../../types/trade';
import FinishedListingSentence from './FinishedListingSentence.vue';
import FinishedOfferSentence from './FinishedOfferSentence.vue';

defineProps<{
  history: MyTrades['history'];
}>();
</script>
