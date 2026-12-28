<template>
  <AppErrorState
    v-if="box.hasFailed"
    title="We couldn't load your box"
    data-test="pokemon-grid__error-state"
    :icon="IconPokeball"
    @retry="box.reload"
  />
  <AppSkeletonGroup
    v-else-if="!box.list"
    class="grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] gap-4"
    label="Loading your box"
  >
    <Skeleton
      v-for="index in 12"
      :key="index"
      class="h-52 rounded-xl"
    />
  </AppSkeletonGroup>
  <template v-else-if="box.list.data.length > 0">
    <ul
      class="grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] gap-4 transition-opacity"
      :class="{ 'opacity-60': box.isLoading }"
      :aria-busy="box.isLoading"
      data-test="pokemon-grid"
    >
      <li
        v-for="pokemon in box.list.data"
        :key="pokemon.id"
      >
        <PokemonCard
          :pokemon="pokemon"
          :is-last-in-party="pokemon.inParty && party.hasOneMember"
          :can-change-party="!!party.data && !party.isChanging"
          :is-changing-party="
            party.isChanging && party.selectedPokemon?.id === pokemon.id
          "
          @add-to-party="party.addPokemon(pokemon)"
          @remove-from-party="party.askToRemovePokemon(pokemon)"
        />
      </li>
    </ul>
    <AppPagination
      :list="box.list"
      :scroll-to-top="true"
    />
    <template v-if="party.data && party.selectedPokemon">
      <PartyRemoveDialog
        v-model:open="party.isRemoveDialogOpen"
        :pokemon-name="party.selectedPokemon.name"
        :loading="party.isChanging"
        @confirm="party.removePokemon(party.selectedPokemon)"
      />
      <PartySwapDialog
        v-model:open="party.isSwapDialogOpen"
        :pokemon-name="party.selectedPokemon.name"
        :members="party.data.members"
        :loading="party.isChanging"
        @swap="party.swapPokemon(party.selectedPokemon, $event)"
      />
    </template>
  </template>
  <AppEmptyState
    v-else
    title="No Pokémon in your box"
    description="Catch some Pokémon to see them here."
    data-test="pokemon-grid__empty-state"
    :icon="IconPokeball"
  />
</template>

<script setup lang="ts">
import { IconPokeball } from '@tabler/icons-vue';
import PartyRemoveDialog from '@/app/party/components/PartyRemoveDialog.vue';
import PartySwapDialog from '@/app/party/components/PartySwapDialog.vue';
import { usePartyMembership } from '@/app/party/composables/usePartyMembership';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPagination from '@/shared/components/list/AppPagination.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useBoxPokemon } from '../../composables/useBoxPokemon';
import PokemonCard from './PokemonCard.vue';

const box = useBoxPokemon();
const party = usePartyMembership({ onChanged: box.reload });
</script>
