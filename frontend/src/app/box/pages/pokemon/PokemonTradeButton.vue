<template>
  <Button
    v-if="pokemon.openListingId"
    variant="outline"
    as-child
  >
    <RouterLink
      data-test="pokemon-trade-button__view-listing-link"
      :to="{
        name: 'trade-listing',
        params: { listingId: pokemon.openListingId },
      }"
    >
      <IconArrowsExchange />
      View listing
    </RouterLink>
  </Button>
  <PokemonBlockedButton
    v-else-if="blockedReason"
    data-test="pokemon-trade-button"
    :reason="blockedReason"
  >
    <IconArrowsExchange />
    Trade
  </PokemonBlockedButton>
  <template v-else>
    <Button
      type="button"
      variant="outline"
      data-test="pokemon-trade-button"
      :disabled="!rules.data"
      @click="isOpen = true"
    >
      <IconArrowsExchange />
      Trade
    </Button>
    <TradeListingDetailsDialog
      v-if="rules.data"
      v-model:open="isOpen"
      :pokemon="pokemonToList"
      :rules="rules.data"
      @listed="router.push({ name: 'trading' })"
    />
  </template>
</template>

<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import { computed, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import TradeListingDetailsDialog from '@/app/trading/components/TradeListingDetailsDialog.vue';
import { useTradingRules } from '@/app/trading/composables/useTradingRules';
import { Button } from '@/shared/components/ui/button';
import { TOWER_RUN_REASON, TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import PokemonBlockedButton from './PokemonBlockedButton.vue';

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const router = useRouter();
const rules = useTradingRules();

const isOpen = ref(false);

const pokemonToList = computed(() => ({
  ...props.pokemon,
  types: props.pokemon.species.types,
}));

const blockedReason = computed(() => {
  if (props.pokemon.isLocked) return 'Unlock it first';
  if (props.pokemon.isOnTradeHold) return TRADE_HOLD_REASON;
  if (props.pokemon.isInTowerRun) return TOWER_RUN_REASON;

  return props.pokemon.isLastInParty
    ? 'Your party needs at least one Pokémon'
    : null;
});
</script>
