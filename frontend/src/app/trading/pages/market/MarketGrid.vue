<template>
  <AppErrorState
    v-if="market.hasFailed"
    title="We couldn't load the trade market"
    data-test="market-grid__error-state"
    :icon="IconArrowsExchange"
    @retry="market.reload"
  />
  <AppSkeletonGroup
    v-else-if="!market.list"
    class="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
    label="Loading the trade market"
  >
    <Skeleton
      v-for="index in 12"
      :key="index"
      class="h-72 rounded-xl"
    />
  </AppSkeletonGroup>
  <template v-else-if="market.list.data.length > 0">
    <ul
      class="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4 transition-opacity"
      data-test="market-grid"
      :class="{ 'opacity-60': market.isLoading }"
      :aria-busy="market.isLoading"
    >
      <li
        v-for="listing in market.list.data"
        :key="listing.id"
      >
        <MarketListingCard :listing="listing" />
      </li>
    </ul>
    <AppPagination
      :list="market.list"
      :scroll-to-top="true"
    />
  </template>
  <AppEmptyState
    v-else-if="hasActiveFilters"
    title="No listings match"
    description="Try fewer filters, or check back later: new listings arrive all the time."
    data-test="market-grid__no-match-empty-state"
    :icon="IconFilterOff"
  >
    <Button
      variant="outline"
      as-child
    >
      <RouterLink
        data-test="market-grid__clear-filters-link"
        :to="{ name: 'trading' }"
      >
        Clear filters
      </RouterLink>
    </Button>
  </AppEmptyState>
  <AppEmptyState
    v-else
    title="No listings yet"
    description="When players list Pokémon for trade, they show up here."
    data-test="market-grid__empty-state"
    :icon="IconArrowsExchange"
  />
</template>

<script setup lang="ts">
import { IconArrowsExchange, IconFilterOff } from '@tabler/icons-vue';
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPagination from '@/shared/components/list/AppPagination.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { toQuery } from '@/shared/lib/query';
import MarketListingCard from '../../components/MarketListingCard.vue';
import { useMarketFilters } from '../../composables/useMarketFilters';
import type { useMarketListings } from '../../composables/useMarketListings';

defineProps<{
  market: ReturnType<typeof useMarketListings>;
}>();

const filters = useMarketFilters();

const hasActiveFilters = computed(
  () => Object.keys(toQuery(filters.value)).length > 0,
);
</script>
