<template>
  <Card
    class="gap-3 p-4"
    :data-test="testId"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="text-sm">
        <PlayerNameLink
          :id="offer.offererId"
          :name="offer.offererName"
        />
        <span class="text-muted-foreground">
          · {{ formatTimeAgo(offer.createdAt) }}
        </span>
      </span>
      <div class="flex flex-wrap items-center gap-2">
        <template v-if="listing.isSeller && listing.status === 'open'">
          <AppButton
            type="button"
            variant="ghost"
            :loading="declining.isRunning"
            :data-test="`${testId}__decline-button`"
            @click="declining.run"
          >
            Decline
          </AppButton>
          <TradeOfferAcceptDialog
            :listing="listing"
            :offer="offer"
          />
        </template>
        <TradeStatusBadge
          v-else
          :status="offer.status"
          :data-test="`${testId}__status`"
        />
        <AppButton
          v-if="offer.isOwn && offer.status === 'pending'"
          type="button"
          variant="ghost"
          :loading="withdrawing.isRunning"
          :data-test="`${testId}__withdraw-button`"
          @click="withdrawing.run"
        >
          Withdraw
        </AppButton>
      </div>
    </div>
    <ul class="flex flex-wrap gap-2">
      <li
        v-for="pokemon in offer.pokemon"
        :key="pokemon.id"
        class="flex items-center gap-2 rounded-lg border p-2"
      >
        <SpeciesPortrait
          class="size-10 shrink-0"
          :url="pokemon.portrait"
          :name="pokemon.name"
        />
        <span class="flex flex-col">
          <PokemonDisplayName
            class="text-sm font-semibold"
            :name="pokemon.name"
            :gender="pokemon.gender"
          />
          <span class="text-xs text-muted-foreground tabular-nums">
            Lv {{ pokemon.level }} · +{{ pokemon.boost }}
          </span>
        </span>
        <TradedPokemonDialog :pokemon="pokemon">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            :data-test="`${testId}__pokemon-${pokemon.id}-details-button`"
          >
            Details
          </Button>
        </TradedPokemonDialog>
      </li>
      <li
        v-for="item in offer.items"
        :key="item.itemId"
        class="flex items-center gap-2 rounded-lg border p-2 text-sm"
        :data-test="`${testId}__item`"
      >
        <ItemSprite
          :url="item.sprite"
          :name="item.name"
        />
        <span>
          <strong class="tabular-nums">x{{ item.quantity }}</strong>
          {{ item.name }}
        </span>
      </li>
    </ul>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import PlayerNameLink from '@/shared/components/game/PlayerNameLink.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatTimeAgo } from '@/shared/lib/time';
import TradedPokemonDialog from '../../components/TradedPokemonDialog.vue';
import TradeStatusBadge from '../../components/TradeStatusBadge.vue';
import { useDeclineOffer } from '../../composables/useDeclineOffer';
import { useWithdrawOffer } from '../../composables/useWithdrawOffer';
import type { TradeListing, TradeOffer } from '../../types/trade';
import TradeOfferAcceptDialog from './TradeOfferAcceptDialog.vue';

const props = defineProps<{
  listing: TradeListing;
  offer: TradeOffer;
}>();

const testId = computed(() => `trade-offer-${props.offer.id}-card`);

const declining = useDeclineOffer(() => props.offer);
const withdrawing = useWithdrawOffer(() => props.offer);
</script>
