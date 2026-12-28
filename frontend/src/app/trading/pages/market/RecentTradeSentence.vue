<template>
  <span class="contents">
    <PlayerNameLink
      :id="trade.sellerId"
      :name="trade.sellerName"
    />
    traded
    <TradedPokemonBadge :pokemon="trade.pokemon" />
    to
    <PlayerNameLink
      :id="trade.buyerId"
      :name="trade.buyerName"
    />
    for
    <template
      v-for="(pokemon, index) in trade.offered.pokemon"
      :key="index"
    >
      <span v-if="index > 0">+</span>
      <TradedPokemonBadge :pokemon="pokemon" />
    </template>
    <span
      v-for="(item, index) in trade.offered.items"
      :key="item.itemId"
    >
      {{ index > 0 || trade.offered.pokemon.length > 0 ? '+ ' : ''
      }}{{ describeItem(item) }}
    </span>
  </span>
</template>

<script setup lang="ts">
import PlayerNameLink from '@/shared/components/game/PlayerNameLink.vue';
import TradedPokemonBadge from '../../components/TradedPokemonBadge.vue';
import { describeItem } from '../../lib/offer';
import type { RecentTrade } from '../../types/trade';

defineProps<{
  trade: RecentTrade;
}>();
</script>
