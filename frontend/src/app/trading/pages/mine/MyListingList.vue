<template>
  <Card
    v-if="listings.length > 0"
    class="gap-0 py-0"
  >
    <ul
      class="flex flex-col divide-y"
      data-test="my-listing-list"
    >
      <li
        v-for="listing in listings"
        :key="listing.id"
      >
        <RouterLink
          class="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
          :to="{ name: 'trade-listing', params: { listingId: listing.id } }"
          :data-test="`my-listing-list__listing-${listing.id}-link`"
        >
          <SpeciesPortrait
            class="size-10 shrink-0"
            :url="listing.pokemon.portrait"
            :name="listing.pokemon.name"
          />
          <span class="flex min-w-0 flex-1 flex-col">
            <strong class="text-sm">{{ listing.pokemon.name }}</strong>
            <span class="text-xs text-muted-foreground tabular-nums">
              Lv {{ listing.pokemon.level }} · +{{ listing.pokemon.boost }} ·
              {{ expiryText(listing) }}
            </span>
          </span>
          <Badge
            variant="outline"
            class="tabular-nums"
            :class="
              listing.pendingOfferCount > 0 &&
              'border-yellow-300 bg-yellow-100 text-yellow-800 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-300'
            "
            :data-test="`my-listing-list__listing-${listing.id}-offer-count`"
          >
            {{ offerCountText(listing) }}
          </Badge>
          <TradeStatusBadge status="open" />
        </RouterLink>
      </li>
    </ul>
  </Card>
  <AppEmptyState
    v-else
    title="No listings yet"
    description="List a Pokémon on the trade market and other players can make offers for it."
    data-test="my-listing-list__empty-state"
    :icon="IconArrowsExchange"
  >
    <Button as-child>
      <RouterLink :to="{ name: 'trading' }">Go to the trade market</RouterLink>
    </Button>
  </AppEmptyState>
</template>

<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatTimeLeft } from '@/shared/lib/time';
import TradeStatusBadge from '../../components/TradeStatusBadge.vue';
import type { OpenListing } from '../../types/trade';

defineProps<{
  listings: OpenListing[];
}>();

function expiryText({ expiresAt }: OpenListing) {
  const timeLeft = formatTimeLeft(expiresAt);

  return timeLeft ? `expires in ${timeLeft}` : 'expiring now';
}

function offerCountText({ pendingOfferCount }: OpenListing) {
  if (pendingOfferCount === 0) return 'No offers yet';

  return pendingOfferCount === 1 ? '1 offer' : `${pendingOfferCount} offers`;
}
</script>
