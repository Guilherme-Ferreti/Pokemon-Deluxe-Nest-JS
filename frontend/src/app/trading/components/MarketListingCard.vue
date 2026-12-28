<template>
  <Card
    class="h-full items-center gap-2 p-4 text-center"
    :data-test="testId"
  >
    <SpeciesSprite
      class="size-20"
      :url="listing.pokemon.frontSprite"
      :name="listing.pokemon.name"
    />
    <p
      class="font-semibold text-foreground"
      :data-test="`${testId}__name`"
    >
      <RouterLink
        class="hover:underline"
        :to="listingRoute"
      >
        <PokemonDisplayName
          :name="listing.pokemon.name"
          :gender="listing.pokemon.gender"
        />
      </RouterLink>
    </p>
    <div class="flex flex-wrap justify-center gap-1">
      <Badge
        variant="secondary"
        class="tabular-nums"
      >
        Lv {{ listing.pokemon.level }}
      </Badge>
      <Badge
        variant="secondary"
        class="tabular-nums"
      >
        +{{ listing.pokemon.boost }}
      </Badge>
    </div>
    <PokemonTypeBadges
      class="justify-center"
      :types="listing.pokemon.types"
    />
    <span
      v-if="!hideSeller"
      class="text-xs text-muted-foreground"
    >
      by
      <PlayerNameLink
        :id="listing.sellerId"
        :name="listing.sellerName"
      />
    </span>
    <div
      class="flex w-full justify-between text-xs text-muted-foreground"
      :data-test="`${testId}__meta`"
    >
      <span class="tabular-nums">
        {{ listing.pendingOfferCount }}
        {{ listing.pendingOfferCount === 1 ? 'offer' : 'offers' }}
      </span>
      <span>{{ timeLeft ? `${timeLeft} left` : 'Expiring now' }}</span>
    </div>
    <div class="mt-auto grid w-full grid-cols-2 gap-2">
      <TradedPokemonDialog :pokemon="listing.pokemon">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          :data-test="`${testId}__details-button`"
        >
          Details
        </Button>
      </TradedPokemonDialog>
      <Button
        variant="outline"
        size="sm"
        as-child
      >
        <RouterLink
          :to="listingRoute"
          :data-test="`${testId}__view-link`"
        >
          View
        </RouterLink>
      </Button>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import PlayerNameLink from '@/shared/components/game/PlayerNameLink.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatTimeLeft } from '@/shared/lib/time';
import TradedPokemonDialog from './TradedPokemonDialog.vue';
import type { MarketListing } from '../types/trade';

const props = defineProps<{
  listing: MarketListing;
  hideSeller?: boolean;
}>();

const testId = computed(() => `market-listing-${props.listing.id}-card`);

const timeLeft = computed(() => formatTimeLeft(props.listing.expiresAt));

const listingRoute = computed(() => ({
  name: 'trade-listing',
  params: { listingId: props.listing.id },
}));
</script>
