<template>
  <PokemonBlockedButton
    v-if="blockedReason"
    :reason="blockedReason"
    :data-test="testId"
  >
    {{ label }}
  </PokemonBlockedButton>
  <AppButton
    v-else
    type="button"
    variant="outline"
    :disabled="!party.data"
    :loading="party.isChanging"
    :data-test="testId"
    @click="
      pokemon.inParty
        ? party.askToRemovePokemon(pokemon)
        : party.addPokemon(pokemon)
    "
  >
    {{ label }}
  </AppButton>
  <template v-if="party.data">
    <PartyRemoveDialog
      v-model:open="party.isRemoveDialogOpen"
      :pokemon-name="pokemon.name"
      :loading="party.isChanging"
      @confirm="party.removePokemon(pokemon)"
    />
    <PartySwapDialog
      v-model:open="party.isSwapDialogOpen"
      :pokemon-name="pokemon.name"
      :members="party.data.members"
      :loading="party.isChanging"
      @swap="party.swapPokemon(pokemon, $event)"
    />
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import PartyRemoveDialog from '@/app/party/components/PartyRemoveDialog.vue';
import PartySwapDialog from '@/app/party/components/PartySwapDialog.vue';
import { usePartyMembership } from '@/app/party/composables/usePartyMembership';
import AppButton from '@/shared/components/form/AppButton.vue';
import { useReloadPokemon } from '../../composables/usePokemonDetails';
import { TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import PokemonBlockedButton from './PokemonBlockedButton.vue';

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const party = usePartyMembership({ onChanged: useReloadPokemon() });

const label = computed(() =>
  props.pokemon.inParty ? 'Remove from party' : 'Add to party',
);

const testId = computed(() =>
  props.pokemon.inParty
    ? 'pokemon-remove-from-party-button'
    : 'pokemon-add-to-party-button',
);

const blockedReason = computed(() => {
  if (props.pokemon.inParty) {
    return party.hasOneMember ? 'Your party needs at least one Pokémon' : null;
  }

  return props.pokemon.isOnTradeHold ? TRADE_HOLD_REASON : null;
});
</script>
