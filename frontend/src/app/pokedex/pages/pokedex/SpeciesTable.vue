<template>
  <Table data-test="species-table">
    <TableHeader>
      <TableRow>
        <TableHead class="w-12 whitespace-normal">Dex No.</TableHead>
        <TableHead>Portrait</TableHead>
        <AppTableHeadSortable
          class="w-50"
          title="Name"
          column="name"
          is-text
          :current="filters"
          @sort="sort"
        />
        <TableHead>Type(s)</TableHead>
        <TableHead>Generation</TableHead>
        <TableHead>Regular</TableHead>
        <TableHead>Shiny</TableHead>
        <TableHead></TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow
        v-for="(species, index) in speciesList"
        :key="species.id"
      >
        <TableCell
          class="text-muted-foreground"
          :data-test="`species-table__row-${index + 1}-pokedex-number`"
        >
          {{ species.pokedexNumber }}
        </TableCell>
        <TableCell>
          <SpeciesPortrait
            :name="species.name"
            :url="species.portrait"
          />
        </TableCell>
        <TableCell
          class="font-medium whitespace-normal"
          :data-test="`species-table__row-${index + 1}-name`"
        >
          {{ species.name }}
        </TableCell>
        <TableCell>
          <PokemonTypeBadges
            :types="species.types"
            :data-test="`species-table__row-${index + 1}-types`"
          />
        </TableCell>
        <TableCell
          class="text-muted-foreground"
          :data-test="`species-table__row-${index + 1}-generation`"
        >
          {{ generationLabels[species.generation] }}
        </TableCell>
        <TableCell>
          <InBoxIcon v-if="species.regularInBox" />
          <NotInBoxIcon v-else />
        </TableCell>
        <TableCell>
          <InBoxIcon v-if="species.shinyInBox" />
          <NotInBoxIcon v-else />
        </TableCell>
        <TableCell>
          <RouterLink
            class="flex items-center gap-1 hover:underline"
            :data-test="`species-table__view-species-${species.id}-link`"
            :to="{ name: 'pokedex-species', params: { slug: species.slug } }"
          >
            <IconEye class="size-4" />
            <span aria-hidden="true">View</span>
            <span class="sr-only">View {{ species.name }}</span>
          </RouterLink>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>

<script setup lang="ts">
import { IconEye } from '@tabler/icons-vue';
import { RouterLink, useRouter } from 'vue-router';
import InBoxIcon from '@/shared/components/game/InBoxIcon.vue';
import NotInBoxIcon from '@/shared/components/game/NotInBoxIcon.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import AppTableHeadSortable from '@/shared/components/list/AppTableHeadSortable.vue';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { generationLabels } from '@/shared/lib/labels';
import { toQuery } from '@/shared/lib/query';
import { toggleSort } from '@/shared/lib/sort';
import { usePokedexFilters } from '../../composables/usePokedexFilters';
import {
  defaultPokedexSort,
  type PokedexSort,
} from '../../types/pokedex-filters';
import type { SpeciesListItem } from '../../types/species';

defineProps<{
  speciesList: SpeciesListItem[];
}>();

const router = useRouter();
const filters = usePokedexFilters();

function sort(column: PokedexSort['sort']) {
  const sorted = toggleSort(filters.value, column, defaultPokedexSort);

  void router.push({ query: toQuery({ ...filters.value, ...sorted }) });
}
</script>
