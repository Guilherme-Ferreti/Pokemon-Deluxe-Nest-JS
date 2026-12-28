<template>
  <template v-if="listing.status === 'traded'">
    You traded <strong>{{ listing.pokemon.name }}</strong> to
    {{ listing.tradedTo ?? 'another player' }}
    <template v-if="listing.offered">
      for {{ describeOffered(listing.offered) }}
    </template>
  </template>
  <template v-else-if="listing.status === 'expired'">
    Your <strong>{{ listing.pokemon.name }}</strong> listing expired; the
    {{ formatMoney(listing.fee) }} fee was refunded
  </template>
  <template v-else>
    You cancelled your <strong>{{ listing.pokemon.name }}</strong> listing
  </template>
</template>

<script setup lang="ts">
import { formatMoney } from '@/shared/lib/utils';
import { describeOffered } from '../../lib/offer';
import type { FinishedListing } from '../../types/trade';

defineProps<{
  listing: FinishedListing;
}>();
</script>
