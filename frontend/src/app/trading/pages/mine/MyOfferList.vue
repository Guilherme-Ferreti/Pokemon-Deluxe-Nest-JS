<template>
  <Card
    v-if="offers.length > 0"
    class="gap-0 py-0"
  >
    <ul
      class="flex flex-col divide-y"
      data-test="my-offer-list"
    >
      <li
        v-for="offer in offers"
        :key="offer.id"
      >
        <RouterLink
          class="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
          :to="{
            name: 'trade-listing',
            params: { listingId: offer.listingId },
          }"
          :data-test="`my-offer-list__offer-${offer.id}-link`"
        >
          <SpeciesPortrait
            class="size-10 shrink-0"
            :url="offer.pokemon.portrait"
            :name="offer.pokemon.name"
          />
          <span class="flex min-w-0 flex-1 flex-col">
            <strong class="text-sm">For {{ offer.pokemon.name }}</strong>
            <span class="text-xs text-muted-foreground">
              by {{ offer.sellerUsername }} · you offered
              {{ describeOffered(offer.offered) }}
            </span>
          </span>
          <TradeStatusBadge status="pending" />
        </RouterLink>
      </li>
    </ul>
  </Card>
  <AppEmptyState
    v-else
    title="No offers yet"
    description="Find a Pokémon on the trade market and make an offer for it."
    data-test="my-offer-list__empty-state"
    :icon="IconArrowsExchange"
  >
    <Button
      variant="outline"
      as-child
    >
      <RouterLink :to="{ name: 'trading' }">Go to the trade market</RouterLink>
    </Button>
  </AppEmptyState>
</template>

<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import TradeStatusBadge from '../../components/TradeStatusBadge.vue';
import { describeOffered } from '../../lib/offer';
import type { PendingOffer } from '../../types/trade';

defineProps<{
  offers: PendingOffer[];
}>();
</script>
