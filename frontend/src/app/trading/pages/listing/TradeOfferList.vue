<template>
  <section
    v-if="listing.offers.length > 0 || listing.isSeller"
    class="flex flex-col gap-3"
    data-test="trade-offer-list"
  >
    <h2 class="text-base font-semibold">{{ title }}</h2>
    <ul
      v-if="listing.offers.length > 0"
      class="flex flex-col gap-3"
    >
      <li
        v-for="offer in listing.offers"
        :key="offer.id"
      >
        <TradeOfferCard
          :listing="listing"
          :offer="offer"
        />
      </li>
    </ul>
    <p
      v-else
      class="text-sm text-muted-foreground"
      data-test="trade-offer-list__empty-state"
    >
      {{
        listing.status === 'open'
          ? 'No offers yet. Players can make one while the listing is open.'
          : 'This listing ended without a trade.'
      }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { TradeListing } from '../../types/trade';
import TradeOfferCard from './TradeOfferCard.vue';

const props = defineProps<{
  listing: TradeListing;
}>();

const title = computed(() => {
  const { isSeller, offers } = props.listing;

  if (isSeller) return `Offers · ${offers.length}`;

  return offers.some(({ isOwn }) => isOwn) ? 'Your offer' : 'Accepted offer';
});
</script>
