<template>
  <template v-if="offer.status === 'accepted'">
    {{ offer.sellerUsername }} accepted your offer: you got
    <strong>{{ offer.pokemon.name }}</strong> for
    {{ describeOffered(offer.offered) }}
  </template>
  <template v-else-if="offer.status === 'withdrawn'">
    You withdrew your offer for <strong>{{ offer.pokemon.name }}</strong>
  </template>
  <template v-else>
    {{ declinedText.before }} <strong>{{ offer.pokemon.name }}</strong>{{
      declinedText.after
    }}; your Pokémon and items came back
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { describeOffered } from '../../lib/offer';
import type { FinishedOffer, ListingStatus } from '../../types/trade';

const props = defineProps<{
  offer: FinishedOffer;
}>();

const declinedText = computed(() => {
  const { sellerUsername, listingStatus } = props.offer;

  const texts: Record<ListingStatus, { before: string; after: string }> = {
    open: { before: `${sellerUsername} declined your offer for`, after: '' },
    traded: { before: `${sellerUsername} traded`, after: ' for another offer' },
    cancelled: { before: `${sellerUsername} cancelled the`, after: ' listing' },
    expired: { before: 'The', after: ' listing expired' },
  };

  return texts[listingStatus];
});
</script>
