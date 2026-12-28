<template>
  <div class="flex flex-col gap-3">
    <AppInput
      v-model="tradeable.search"
      type="search"
      name="search"
      placeholder="Search your Pokémon..."
      :icon="IconSearch"
    />
    <AppErrorState
      v-if="tradeable.hasFailed"
      title="We couldn't load your Pokémon"
      data-test="tradeable-pokemon-picker__error-state"
      :icon="IconPokeball"
      @retry="tradeable.reload"
    />
    <AppSkeletonGroup
      v-else-if="!tradeable.list"
      class="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2"
      label="Loading your Pokémon"
    >
      <Skeleton
        v-for="index in 8"
        :key="index"
        class="h-28 rounded-lg"
      />
    </AppSkeletonGroup>
    <AppEmptyState
      v-else-if="tradeable.list.length === 0"
      title="No Pokémon found"
      description="Try another name."
      data-test="tradeable-pokemon-picker__empty-state"
      :icon="IconPokeball"
    />
    <ul
      v-else
      class="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2 transition-opacity"
      data-test="tradeable-pokemon-picker__pokemon-list"
      :class="{ 'opacity-60': tradeable.isLoading }"
      :aria-busy="tradeable.isLoading"
    >
      <li
        v-for="pokemon in tradeable.list"
        :key="pokemon.id"
      >
        <button
          type="button"
          class="flex h-full w-full flex-col items-center gap-1 rounded-lg border bg-card p-3 text-center text-sm transition-colors not-disabled:hover:bg-muted disabled:opacity-50 aria-pressed:bg-muted aria-pressed:ring-1 aria-pressed:ring-primary"
          :aria-pressed="selectedIds && isSelected(pokemon)"
          :disabled="
            untradeableReason(pokemon) !== null ||
            (isLimitReached && !isSelected(pokemon))
          "
          :data-test="`tradeable-pokemon-picker__pokemon-${pokemon.id}-button`"
          @click="$emit('select', pokemon)"
        >
          <SpeciesPortrait
            class="size-10"
            :url="pokemon.portrait"
            :name="pokemon.name"
          />
          <PokemonDisplayName
            class="font-semibold wrap-anywhere"
            :name="pokemon.name"
            :gender="pokemon.gender"
          />
          <span class="text-xs text-muted-foreground tabular-nums">
            {{
              untradeableReason(pokemon) ??
              `Lv ${pokemon.level} · +${pokemon.boost}`
            }}
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { IconPokeball, IconSearch } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useTradeablePokemon } from '../composables/useTradeablePokemon';
import { untradeableReason } from '../lib/offer';
import type { TradeablePokemon } from '../types/trade';

const props = defineProps<{
  /** Leave out when picking one is what the picker is for. */
  selectedIds?: string[];
  isLimitReached?: boolean;
}>();

defineEmits<{
  select: [pokemon: TradeablePokemon];
}>();

const tradeable = useTradeablePokemon();

const isSelected = ({ id }: TradeablePokemon) =>
  props.selectedIds?.includes(id) ?? false;
</script>
