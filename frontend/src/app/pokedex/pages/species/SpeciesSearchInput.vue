<template>
  <Combobox
    v-model:open="isOpen"
    :ignore-filter="true"
  >
    <ComboboxAnchor as-child>
      <ComboboxInput as-child>
        <InputGroup class="w-full bg-background shadow-xs">
          <InputGroupInput
            v-model="autocomplete.search"
            name="search"
            type="search"
            placeholder="Search a Pokémon..."
            autocomplete="off"
            maxlength="50"
          />
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
        </InputGroup>
      </ComboboxInput>
    </ComboboxAnchor>
    <ComboboxList
      v-if="autocomplete.search.trim()"
      class="w-(--reka-popper-anchor-width)"
    >
      <ul
        v-if="autocomplete.isSearching"
        class="flex flex-col"
      >
        <li
          v-for="i in 5"
          :key="i"
          class="flex items-center gap-2 px-2 py-1.5"
        >
          <Skeleton class="size-8 shrink-0 rounded-sm" />
          <div class="flex flex-col gap-1.5">
            <Skeleton class="h-3 w-10" />
            <Skeleton class="h-4 w-30" />
          </div>
        </li>
      </ul>
      <ComboboxEmpty
        v-else-if="autocomplete.options.length === 0"
        data-test="species-search-input__empty-state"
      >
        No Pokémon found.
      </ComboboxEmpty>
      <ComboboxGroup
        v-else
        data-test="species-search-input__autocomplete-options-list"
      >
        <ComboboxItem
          v-for="option in autocomplete.options"
          :key="option.slug"
          :value="option"
          @select.prevent="openSpecies(option)"
        >
          <SpeciesPortrait
            :url="option.portrait"
            :name="option.name"
          />
          <div class="flex flex-col justify-between">
            <span class="text-[9px] font-black tracking-widest text-slate-400">
              #{{ formatPokedexNumber(option.pokedexNumber) }}
            </span>
            <span class="text-sm font-medium">{{ option.name }}</span>
          </div>
        </ComboboxItem>
      </ComboboxGroup>
    </ComboboxList>
  </Combobox>
</template>

<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue';
import { ComboboxInput } from 'reka-ui';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxList,
} from '@/shared/components/ui/combobox';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { formatPokedexNumber } from '@/shared/lib/utils';
import { useSpeciesAutocomplete } from '../../composables/useSpeciesAutocomplete';
import type { SpeciesSummary } from '../../types/species';

const router = useRouter();
const autocomplete = useSpeciesAutocomplete();
const isOpen = ref(false);

function openSpecies({ slug }: SpeciesSummary) {
  isOpen.value = false;
  autocomplete.search = '';

  void router.push({ name: 'pokedex-species', params: { slug } });
}
</script>
