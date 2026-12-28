<template>
  <Card
    class="flex-col gap-6 p-6 sm:flex-row"
    data-test="trade-listing-hero"
  >
    <SpeciesSprite
      class="size-32 shrink-0 self-center sm:self-start"
      :url="pokemon.frontSprite"
      :name="pokemon.name"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <h1
          class="text-2xl font-bold text-foreground"
          data-test="trade-listing-hero__name"
        >
          <PokemonDisplayName
            :name="pokemon.name"
            :gender="pokemon.gender"
          />
        </h1>
        <TradeStatusBadge
          data-test="trade-listing-hero__status"
          :status="listing.status"
        />
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Badge
          variant="secondary"
          class="tabular-nums"
        >
          Lv {{ pokemon.level }}
        </Badge>
        <Badge
          variant="secondary"
          class="tabular-nums"
        >
          Boost +{{ pokemon.boost }}
        </Badge>
        <PokemonTypeBadges :types="pokemon.types" />
      </div>
      <ul
        v-if="pokemon.activeMoves.length > 0"
        class="flex flex-wrap gap-1.5"
      >
        <TradedMoveChip
          v-for="move in pokemon.activeMoves"
          :key="move.id"
          :move="move"
        />
      </ul>
      <blockquote
        v-if="listing.lookingFor"
        class="border-l-2 pl-3 text-sm wrap-anywhere"
        data-test="trade-listing-hero__looking-for"
      >
        <span class="block text-xs text-muted-foreground">Looking for</span>
        {{ listing.lookingFor }}
      </blockquote>
      <p
        class="text-sm text-muted-foreground"
        data-test="trade-listing-hero__meta"
      >
        Listed by
        <PlayerNameLink
          :id="listing.sellerId"
          data-test="trade-listing-hero__seller-link"
          :name="listing.sellerName"
        />
        <template v-if="listing.status === 'open'">
          · {{ timeLeft ? `Expires in ${timeLeft}` : 'Expiring now' }}
        </template>
        <template v-else-if="listing.tradedTo && listing.tradedAt">
          · Traded to
          <PlayerNameLink
            v-if="listing.tradedToId"
            :id="listing.tradedToId"
            :name="listing.tradedTo"
          />
          on {{ formatDate(listing.tradedAt) }}
        </template>
      </p>
      <div class="flex flex-wrap gap-2">
        <TradedPokemonDialog :pokemon="pokemon">
          <Button
            type="button"
            variant="ghost"
            data-test="trade-listing-hero__details-button"
          >
            All details
          </Button>
        </TradedPokemonDialog>
        <TradeOfferDialog
          v-if="listing.canMakeOffer && rules.data"
          :listing="listing"
          :rules="rules.data"
        />
        <TradeListingCancelDialog
          v-if="listing.isSeller && listing.status === 'open' && timeLeft"
          :listing="listing"
        />
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import PlayerNameLink from '@/shared/components/game/PlayerNameLink.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatDate, formatTimeLeft } from '@/shared/lib/time';
import TradedMoveChip from '../../components/TradedMoveChip.vue';
import TradedPokemonDialog from '../../components/TradedPokemonDialog.vue';
import TradeStatusBadge from '../../components/TradeStatusBadge.vue';
import { useTradingRules } from '../../composables/useTradingRules';
import type { TradeListing } from '../../types/trade';
import TradeListingCancelDialog from './TradeListingCancelDialog.vue';
import TradeOfferDialog from './TradeOfferDialog.vue';

const props = defineProps<{
  listing: TradeListing;
}>();

const rules = useTradingRules();

const pokemon = computed(() => props.listing.pokemon);
const timeLeft = computed(() => formatTimeLeft(props.listing.expiresAt));
</script>
