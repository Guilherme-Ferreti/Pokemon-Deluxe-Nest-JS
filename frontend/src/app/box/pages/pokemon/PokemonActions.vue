<template>
  <div
    class="flex flex-wrap items-center gap-2"
    data-test="pokemon-actions"
  >
    <PokemonEvolveDialog :pokemon="pokemon" />
    <PokemonBoostDialog :pokemon="pokemon" />
    <PokemonStatsDialog :pokemon="pokemon" />
    <PokemonTradeButton :pokemon="pokemon" />
    <PokemonPartyButton :pokemon="pokemon" />
    <PokemonLockDialog :pokemon="pokemon" />
    <PokemonReleaseDialog
      class="@xl/hero:ml-auto"
      :pokemon="pokemon"
    />
  </div>
</template>

<script setup lang="ts">
import type { PokemonDetails } from '../../types/pokemon-details';
import PokemonBoostDialog from './PokemonBoostDialog.vue';
import PokemonEvolveDialog from './PokemonEvolveDialog.vue';
import PokemonLockDialog from './PokemonLockDialog.vue';
import PokemonPartyButton from './PokemonPartyButton.vue';
import PokemonReleaseDialog from './PokemonReleaseDialog.vue';
import PokemonStatsDialog from './PokemonStatsDialog.vue';
import PokemonTradeButton from './PokemonTradeButton.vue';

defineProps<{
  pokemon: PokemonDetails;
}>();
</script>
