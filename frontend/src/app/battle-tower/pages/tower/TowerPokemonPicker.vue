<template>
  <div class="flex flex-col gap-3">
    <AppInput
      v-model="pokemon.search"
      type="search"
      :name="`tower-${from}-search`"
      placeholder="Search your Pokémon..."
      :icon="IconSearch"
    />
    <AppErrorState
      v-if="pokemon.hasFailed"
      title="We couldn't load your Pokémon"
      data-test="tower-pokemon-picker__error-state"
      :icon="IconPokeball"
      @retry="pokemon.reload"
    />
    <AppSkeletonGroup
      v-else-if="!pokemon.list"
      class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2"
      label="Loading your Pokémon"
    >
      <Skeleton
        v-for="index in 6"
        :key="index"
        class="h-16 rounded-lg"
      />
    </AppSkeletonGroup>
    <AppEmptyState
      v-else-if="pokemon.list.length === 0"
      title="No Pokémon found"
      data-test="tower-pokemon-picker__empty-state"
      :description="
        from === 'party'
          ? 'Try another name, or look in your Box.'
          : 'Try another name, or pick from your party.'
      "
      :icon="IconPokeball"
    />
    <template v-else>
      <ul
        class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2 transition-opacity"
        data-test="tower-pokemon-picker__pokemon-list"
        :class="{ 'opacity-60': pokemon.isLoading }"
        :aria-busy="pokemon.isLoading"
      >
        <li
          v-for="(member, index) in pokemon.list"
          :key="member.id"
        >
          <Field
            orientation="horizontal"
            class="min-h-16 items-center gap-3 rounded-lg border bg-card p-3 transition-colors duration-200 motion-reduce:transition-none"
            :class="{
              'bg-muted ring-1 ring-primary': isPicked(member),
              'opacity-50': isDisabled(member),
            }"
          >
            <Checkbox
              :id="`tower-pokemon-${member.id}`"
              class="size-6 rounded-full"
              :model-value="isPicked(member)"
              :disabled="isDisabled(member)"
              :aria-label="`Pick ${member.name}`"
              :data-test="`tower-pokemon-picker__${from}-${index + 1}-checkbox`"
              @update:model-value="togglePick(member)"
            >
              <span class="text-xs font-bold tabular-nums">
                {{ picked.findIndex(({ id }) => id === member.id) + 1 }}
              </span>
            </Checkbox>
            <FieldLabel
              class="flex min-w-0 flex-1 items-center gap-2 font-normal"
              :class="
                isDisabled(member) ? 'cursor-not-allowed' : 'cursor-pointer'
              "
              :for="`tower-pokemon-${member.id}`"
            >
              <SpeciesPortrait
                class="size-8 shrink-0"
                :url="member.portrait"
                :name="member.name"
              />
              <span class="flex min-w-0 flex-col">
                <PokemonDisplayName
                  class="font-semibold wrap-anywhere"
                  :name="member.name"
                  :gender="member.gender"
                />
                <span class="text-xs text-muted-foreground tabular-nums">
                  Lv {{ member.level }}
                </span>
              </span>
            </FieldLabel>
          </Field>
        </li>
      </ul>
      <p
        v-if="pokemon.list.length === maxShown"
        class="text-sm text-muted-foreground"
      >
        Showing your {{ maxShown }} highest-level matches. Search by name to
        find others.
      </p>
    </template>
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
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useTowerPokemon } from '../../composables/useTowerPokemon';
import type { TowerPokemon } from '../../types/tower';

const props = defineProps<{
  from: 'party' | 'box';
  teamSize: number;
  maxShown?: number;
}>();

const picked = defineModel<TowerPokemon[]>({ required: true });

const pokemon = useTowerPokemon(props.from);

const isPicked = ({ id }: TowerPokemon) =>
  picked.value.some((one) => one.id === id);

const isDisabled = (member: TowerPokemon) =>
  !isPicked(member) && picked.value.length >= props.teamSize;

function togglePick(member: TowerPokemon) {
  picked.value = isPicked(member)
    ? picked.value.filter(({ id }) => id !== member.id)
    : [...picked.value, member];
}
</script>
