<template>
  <section
    class="flex flex-col gap-2"
    data-test="player-listing-grid"
  >
    <h2 class="text-base font-semibold">Active trade listings</h2>
    <ul
      v-if="listings.length > 0"
      class="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
    >
      <li
        v-for="listing in listings"
        :key="listing.id"
      >
        <MarketListingCard
          hide-seller
          :listing="listing"
        />
      </li>
    </ul>
    <Card
      v-else
      class="p-4"
    >
      <p
        class="text-sm text-muted-foreground"
        data-test="player-listing-grid__empty-state"
      >
        No active listings.
      </p>
    </Card>
  </section>
</template>

<script setup lang="ts">
import MarketListingCard from '@/app/trading/components/MarketListingCard.vue';
import type { MarketListing } from '@/app/trading/types/trade';
import { Card } from '@/shared/components/ui/card';

defineProps<{
  listings: MarketListing[];
}>();
</script>
