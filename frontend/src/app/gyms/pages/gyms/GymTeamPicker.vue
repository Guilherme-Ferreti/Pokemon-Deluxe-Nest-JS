<template>
  <ul
    v-if="party.length > 0"
    class="flex flex-col gap-1.5"
    data-test="gym-team-picker"
  >
    <li
      v-for="(pokemon, index) in party"
      :key="pokemon.id"
    >
      <Field
        orientation="horizontal"
        class="min-h-10 items-center gap-3 rounded-lg border bg-card p-3 transition-colors duration-200 motion-reduce:transition-none"
        :class="{
          'bg-muted ring-1 ring-primary': isPicked(pokemon.id),
          'opacity-50': isDisabled(pokemon.id),
        }"
      >
        <Checkbox
          :id="`gym-team-picker-${pokemon.id}`"
          class="size-6 rounded-full"
          :model-value="isPicked(pokemon.id)"
          :disabled="isDisabled(pokemon.id)"
          :aria-label="`Pick ${pokemon.name}`"
          :data-test="`gym-team-picker__pokemon-${index + 1}-checkbox`"
          @update:model-value="togglePick(pokemon.id)"
        >
          <span class="text-xs font-bold tabular-nums">
            {{ pickedIds.indexOf(pokemon.id) + 1 }}
          </span>
        </Checkbox>
        <FieldLabel
          class="flex flex-1 items-center gap-3 font-normal"
          :class="
            isDisabled(pokemon.id) ? 'cursor-not-allowed' : 'cursor-pointer'
          "
          :for="`gym-team-picker-${pokemon.id}`"
        >
          <SpeciesPortrait
            class="size-8"
            :url="pokemon.portrait"
            :name="pokemon.name"
          />
          <span class="flex flex-col">
            <PokemonDisplayName
              class="font-semibold"
              :name="pokemon.name"
              :gender="pokemon.gender"
            />
            <span class="text-xs text-muted-foreground tabular-nums">
              Lv {{ pokemon.level }}
            </span>
          </span>
        </FieldLabel>
      </Field>
    </li>
  </ul>
  <AppEmptyState
    v-else
    title="Your party is empty"
    description="Add Pokémon to your party to challenge a gym."
    :icon="IconPokeball"
  />
</template>

<script setup lang="ts">
import { IconPokeball } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import type { GymPartyPokemon } from '../../types/gym';

const props = defineProps<{
  party: GymPartyPokemon[];
  maxSize: number;
}>();

const pickedIds = defineModel<string[]>({ required: true });

const isPicked = (pokemonId: string) => pickedIds.value.includes(pokemonId);

const isDisabled = (pokemonId: string) =>
  !isPicked(pokemonId) && pickedIds.value.length >= props.maxSize;

function togglePick(pokemonId: string) {
  pickedIds.value = isPicked(pokemonId)
    ? pickedIds.value.filter((pickedId) => pickedId !== pokemonId)
    : [...pickedIds.value, pokemonId];
}
</script>
