<template>
  <AppInfoCard
    title="Base Moves"
    data-test="base-moves-card"
    :description="`The moves ${species.name} knows when caught`"
  >
    <Table class="table-content-centered table-empty-cell-placeholder">
      <TableHeader>
        <TableRow>
          <AppTableHeadSortable
            v-for="column in columns"
            :key="column.name"
            :class="{ 'w-55': column.name === 'name' }"
            :title="column.title"
            :column="column.name"
            :is-text="column.isText"
            :current="moves.current"
            @sort="moves.toggle"
          />
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow
          v-for="(move, index) in moves.sortedItems"
          :key="move.id"
        >
          <TableCell :data-test="`base-moves-card__row-${index + 1}-name`">
            <MoveNameLabel
              :name="move.name"
              :is-z-move="move.isZMove"
              :is-dynamax-move="move.isDynamaxMove"
            />
          </TableCell>
          <TableCell :data-test="`base-moves-card__row-${index + 1}-type`">
            <PokemonTypeBadges :types="[move.type]" />
          </TableCell>
          <TableCell :data-test="`base-moves-card__row-${index + 1}-power`">
            {{ move.power }}
          </TableCell>
          <TableCell :data-test="`base-moves-card__row-${index + 1}-accuracy`">
            {{ move.accuracy }}%
          </TableCell>
          <TableCell :data-test="`base-moves-card__row-${index + 1}-ailment`">
            {{ move.ailment ? ailmentLabels[move.ailment] : '' }}
          </TableCell>
          <TableCell
            :data-test="`base-moves-card__row-${index + 1}-ailment-chance`"
          >
            {{ move.ailmentChance ? `${move.ailmentChance}%` : '' }}
          </TableCell>
          <TableCell
            :data-test="`base-moves-card__row-${index + 1}-flinch-chance`"
          >
            {{ move.flinchChance ? `${move.flinchChance}%` : '' }}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </AppInfoCard>
</template>

<script setup lang="ts">
import AppInfoCard from '@/shared/components/content/AppInfoCard.vue';
import MoveNameLabel from '@/shared/components/game/MoveNameLabel.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import AppTableHeadSortable from '@/shared/components/list/AppTableHeadSortable.vue';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { useSortable } from '@/shared/composables/useSortable';
import { ailmentLabels } from '@/shared/lib/labels';
import type { BaseMove, SpeciesDetails } from '../../types/species';

const props = defineProps<{
  species: SpeciesDetails;
}>();

const columns: {
  name: Extract<keyof BaseMove, string>;
  title: string;
  isText?: boolean;
}[] = [
  { name: 'name', title: 'Move', isText: true },
  { name: 'type', title: 'Type', isText: true },
  { name: 'power', title: 'Power' },
  { name: 'accuracy', title: 'Accuracy' },
  { name: 'ailment', title: 'Ailment', isText: true },
  { name: 'ailmentChance', title: 'Ailment chance' },
  { name: 'flinchChance', title: 'Flinch chance' },
];

const moves = useSortable(() => props.species.baseMoves, 'name');
</script>
